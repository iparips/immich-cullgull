// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FetchFn } from '../../wire/models/fetch-fn'
import { JsonQuestion } from '../json-question'
import { MistralError } from '../mistral-error'
import { MistralRequestSender } from '../mistral-request-sender'
import { MistralSettings } from '../mistral-settings'

const SCHEMA = { type: 'object' }

describe('MistralRequestSender', () => {
  describe('askForJson', () => {
    const fetchFn = vi.fn<FetchFn>()
    const sender = new MistralRequestSender(new MistralSettings('secret-key', 'a-model'), fetchFn)
    const { signal } = new AbortController()
    const question = new JsonQuestion('Read this.', { text: 'Some text' }, 'answer', SCHEMA)
    const ask = (askSignal = signal) => sender.askForJson(question, askSignal)
    const answerWith = (content: string) =>
      Response.json({ choices: [{ finish_reason: 'stop', message: { content } }] })
    const readSentBody = () =>
      JSON.parse(fetchFn.mock.calls[0][1].body as string) as { messages: unknown }

    beforeEach(() => {
      vi.useFakeTimers()
      fetchFn.mockReset().mockImplementation(() => Promise.resolve(answerWith('{"a":1}')))
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('posts to Mistral with the key and the signal', async () => {
      await ask()

      expect(fetchFn).toHaveBeenCalledWith('https://api.mistral.ai/v1/chat/completions', {
        method: 'POST',
        headers: { authorization: 'Bearer secret-key', 'content-type': 'application/json' },
        body: expect.any(String),
        signal,
      })
    })

    it('posts the model, instructions, data URL and strict schema for an image', async () => {
      const imageUrl = 'data:image/jpeg;base64,AAAA'

      await sender.askForJson(
        new JsonQuestion('Read this.', { imageUrl }, 'answer', SCHEMA),
        signal,
      )

      expect(readSentBody()).toEqual({
        model: 'a-model',
        messages: [
          { role: 'system', content: 'Read this.' },
          { role: 'user', content: [{ type: 'image_url', image_url: imageUrl }] },
        ],
        temperature: 0,
        response_format: {
          type: 'json_schema',
          json_schema: { name: 'answer', schema: SCHEMA, strict: true },
        },
      })
    })

    it('posts a list with the text, then the image, when a question holds both', async () => {
      const content = { text: 'Some text', imageUrl: 'data:image/jpeg;base64,AAAA' }

      await sender.askForJson(new JsonQuestion('Read this.', content, 'answer', SCHEMA), signal)

      expect(readSentBody().messages).toEqual([
        { role: 'system', content: 'Read this.' },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Some text' },
            { type: 'image_url', image_url: 'data:image/jpeg;base64,AAAA' },
          ],
        },
      ])
    })

    it("posts a text as the user's message", async () => {
      await ask()

      expect(readSentBody().messages).toEqual([
        { role: 'system', content: 'Read this.' },
        { role: 'user', content: 'Some text' },
      ])
    })

    it('returns the JSON Mistral answers with', async () => {
      expect(await ask()).toEqual({ a: 1 })
    })

    it('returns null when the body is not JSON', async () => {
      fetchFn.mockResolvedValue(new Response('<html>'))

      expect(await ask()).toBeNull()
    })

    describe('when Mistral fails in passing', () => {
      it.each([429, 500, 502, 503, 504])('asks again after 2 s on %i', async (status) => {
        fetchFn.mockResolvedValueOnce(new Response('', { status }))

        const asking = ask()
        await vi.advanceTimersByTimeAsync(1_999)
        expect(fetchFn).toHaveBeenCalledTimes(1)
        await vi.advanceTimersByTimeAsync(1)

        expect(fetchFn).toHaveBeenCalledTimes(2)
        expect(await asking).toEqual({ a: 1 })
      })

      it('throws the third refusal, after 2 s and 8 s', async () => {
        fetchFn.mockImplementation(() => Promise.resolve(new Response('', { status: 503 })))

        const refusal = expect(ask()).rejects.toEqual(
          new MistralError('Mistral answered 503.', 503),
        )
        await vi.advanceTimersByTimeAsync(9_999)
        expect(fetchFn).toHaveBeenCalledTimes(2)
        await vi.advanceTimersByTimeAsync(1)

        await refusal
        expect(fetchFn).toHaveBeenCalledTimes(3)
      })

      it('stops waiting, and asks no more, when the request is aborted', async () => {
        const controller = new AbortController()
        fetchFn.mockResolvedValue(new Response('', { status: 503 }))

        const abort = expect(ask(controller.signal)).rejects.toThrow('aborted')
        await vi.advanceTimersByTimeAsync(1_000)
        controller.abort()

        await abort
        expect(fetchFn).toHaveBeenCalledTimes(1)
        expect(vi.getTimerCount()).toBe(0)
      })
    })

    describe('when Mistral refuses', () => {
      it('throws that the key was rejected on 401, without asking again', async () => {
        fetchFn.mockResolvedValue(new Response('', { status: 401 }))

        await expect(ask()).rejects.toEqual(new MistralError('Mistral rejected the API key', 401))
        expect(fetchFn).toHaveBeenCalledTimes(1)
      })

      it("throws the status and Mistral's message, cut to 200 characters", async () => {
        fetchFn.mockResolvedValue(Response.json({ message: 'x'.repeat(201) }, { status: 402 }))

        await expect(ask()).rejects.toEqual(
          new MistralError(`Mistral answered 402: ${'x'.repeat(200)}`, 402),
        )
      })

      it('throws the status alone when there is a detail and no message', async () => {
        fetchFn.mockResolvedValue(
          Response.json({ detail: [{ input: 'what was sent' }] }, { status: 422 }),
        )

        await expect(ask()).rejects.toEqual(new MistralError('Mistral answered 422.', 422))
      })
    })

    it('throws a MistralError with a null status when Mistral cannot be reached', async () => {
      fetchFn.mockRejectedValue(new TypeError('fetch failed'))

      await expect(ask()).rejects.toEqual(new MistralError('Could not reach Mistral', null))
    })

    it('passes the abort error on unchanged when the request is aborted', async () => {
      const abortError = new DOMException('Aborted', 'AbortError')
      fetchFn.mockRejectedValue(abortError)

      await expect(ask(AbortSignal.abort())).rejects.toBe(abortError)
    })
  })
})

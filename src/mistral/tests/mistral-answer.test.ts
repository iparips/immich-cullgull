// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { MistralAnswer } from '../mistral-answer'

const anAnswer = (content: unknown, finish_reason = 'stop') => ({
  choices: [{ finish_reason, message: { role: 'assistant', content } }],
})

describe('MistralAnswer', () => {
  describe('readJson', () => {
    it('returns the JSON of a text answer', () => {
      expect(MistralAnswer.readJson(anAnswer('{"kind":"pick"}'))).toEqual({ kind: 'pick' })
    })

    it("returns the JSON of the text parts when the model's thinking comes with them", () => {
      const content = [
        { type: 'thinking', thinking: [{ type: 'text', text: 'A book, it seems.' }] },
        { type: 'text', text: '{"kind":' },
        { type: 'text', text: '"pick"}' },
      ]

      expect(MistralAnswer.readJson(anAnswer(content))).toEqual({ kind: 'pick' })
    })

    it.each([
      ['the answer was cut short', anAnswer('{"kind":"pick"}', 'length')],
      ['the text is not JSON', anAnswer('A book.')],
      ['the answer has no content', anAnswer(null)],
      ['the body has no choices', {}],
      ['the body is null', null],
    ])('returns null when %s', (_, body) => {
      expect(MistralAnswer.readJson(body)).toBeNull()
    })
  })
})

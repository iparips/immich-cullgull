import { type PixelfedError, PixelfedRefusal, ServerAddress } from '../pixelfed'

/** What the page says when a sign-in fails. */
export class SignInMessages {
  static readonly unusableAddress = "Type your server's address, such as pixelfed.example."
  static readonly notStartedHere =
    'That sign-in was not started here, or took more than 10 minutes. Connect again.'

  static describeRefusedApp(server: string, refusal: PixelfedRefusal): string {
    const host = ServerAddress.getHost(server)
    return SignInMessages.quote(`${host} refused Cullgull as an app.`, refusal)
  }

  static describeHeldApp(server: string, refusal: PixelfedError): string {
    const host = ServerAddress.getHost(server)
    const held = `${host} registered Cullgull, but does not let it sign anyone in yet.`
    const cause = 'An administrator may have to approve it first.'
    return SignInMessages.quote(`${held} ${cause}`, refusal)
  }

  static describeDenial(server: string): string {
    return `You did not approve access on ${ServerAddress.getHost(server)}.`
  }

  /** Where the server gave no refusal, the error itself says what went wrong. */
  static describeUnfinished(server: string, error: PixelfedError): string {
    if (!(error instanceof PixelfedRefusal)) return error.message
    const host = ServerAddress.getHost(server)
    return SignInMessages.quote(`${host} did not finish the sign-in.`, error)
  }

  private static quote(sentence: string, { serverMessage }: PixelfedError): string {
    return serverMessage === null ? sentence : `${sentence} It said: ${serverMessage}`
  }
}

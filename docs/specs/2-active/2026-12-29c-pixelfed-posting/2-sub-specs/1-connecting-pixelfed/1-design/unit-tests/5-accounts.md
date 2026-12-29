---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests: Accounts

All test files are in src/posting/accounts/tests. The repositories run on openTestDatabase and aKeyFile.

## AppRepository

### find, save and requireKey

Test file: app-repository.test.ts

```text
app saved
  is found by its server, and by no other
  replaces the one saved before for that server
  has no secret in the table's text
key file replaced since
  find returns null
key file missing
  requireKey throws PostingRefusal
```

## AccountRepository

### find, openSession and save

Test file: account-repository.test.ts

```text
nothing saved
  find and openSession return null
account saved
  find returns it, with its limits
  openSession returns its server and token
  the table holds no token as text
second account saved
  replaces the first
key file replaced since
  find still returns the account
  openSession returns null
```

## SignInRepository

### begin, saveApprovalUrl, getApprovalUrl, take, recordFailure and getFailure

Test file: sign-in-repository.test.ts

```text
begin
  returns a new value each time
  forgets the failure recorded before
take
  returns the server the first time, and null the second
  returns null after 10 minutes
  returns null for a value never begun
getApprovalUrl
  returns the address saved last
  returns null before one is saved, after take, and after 10 minutes
```

## AccountConnector

### start

Test file: account-connector-start.test.ts

```text
parse the address and require the key, else PostingRefusal
app = stored app, unless refused; else register, save, and test the new one
refused again: PostingRefusal with the held message
begin a sign-in and save the address to approve at
```

```text
address cannot be used
  throws PostingRefusal, having sent nothing
stored app is known
  does not register again
no stored app
  registers, saves the app, and saves the address to approve at
stored app is refused
  registers a new one
new app is refused
  throws PostingRefusal quoting the server
  keeps the app saved, for the next try
registration refused
  throws PostingRefusal quoting the server
key file missing
  throws PostingRefusal before registering
```

### finish

Test file: account-connector-finish.test.ts

```text
state unknown
  records that it was not started here, and sends nothing
user denied access
  records that, naming the server
code accepted
  saves the account with its limits and expiry, and returns it
token, profile or limits refused
  records the server's message, returns null and keeps the account before
```

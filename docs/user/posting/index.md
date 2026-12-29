# Posting to Pixelfed

The Posts page connects your Pixelfed account. It is optional, and works only on the computer Cullgull runs on.

## Setting It Up

1. In Immich, create a second API key with only album.read, asset.read, asset.view and tag.read. It cannot change or delete a photo.
2. Set POSTING_IMMICH_API_KEY in .env to that key.
3. Run `make start`, which also creates secrets/posting.key.
4. Open http://posts.cullgull.localhost.

## Connecting Your Account

Type your server's address, such as pixelfed.example, and press "Connect". Approve access on your server, and you return to the Posts page. It shows your username and the day access expires, usually a year away.

- From 14 days before that day, the page asks you to connect again.
- Connecting another account replaces the first.
- Some servers review new apps first. The page says so, and an administrator there has to approve Cullgull before you can connect. Press "Connect" again at any time to check. If the administrator deleted Cullgull instead, delete state/posting/posting.sqlite and run `make restart` to register again.

Anyone using this computer can open the page, since it has no login.

## What Is Kept

| File                         | Holds                                                   | If you delete it                                    |
|------------------------------|---------------------------------------------------------|-----------------------------------------------------|
| state/posting/posting.sqlite | The account, with its access encrypted                  | You connect again                                   |
| secrets/posting.key          | The key to that encryption. Back it up apart from state | `make start` makes a new one, and you connect again |

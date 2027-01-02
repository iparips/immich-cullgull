---
created: 2027-01-02
updated: 2027-01-02
---

# Decisions: The Queue and Its Schedule

No decision is open.

## D15: When Pixelfed's answer to a scheduled post is lost, does Cullgull wait for you, or sort it out by itself? [resolved 2027-01-02]

### Decision

Option 2. The user: "go with the recommendation".

### Problem

Harbour fog goes out at 18:00, and the connection drops before Pixelfed answers. The post may exist. Cullgull looks for it at once, but in the first ten minutes "not there" proves nothing, since Pixelfed may still be making it. With "Publish now", you then press "Check again" later. At a posting time nobody may be at the page for days.

### Option 1: Wait For You

Harbour fog leaves the Queue and shows in Groups as unknown. You press "Check again", and publish or approve it again if it is not on Pixelfed.

Pros
- Nothing is sent a second time without you.

Cons
- A post that was made after all stays out of the History until you look.

### Option 2: Look Again, And Send Again Once It Is Surely Absent

Harbour fog keeps its place. Cullgull looks again later the same evening, by the rules of "Check again". Found, it moves to the History. Surely absent, it is sent again. Still unsure after the last look, it goes to Groups as unknown.

Pros
- Most lost answers settle themselves while you are away.

Cons
- Two posts could follow if Pixelfed took more than ten minutes over the first request. Publishing again by hand has the same gap.

### Recommendation

Option 2: it follows the rules you already rely on, and a Queue meant to run for weeks should not need you for a dropped connection.

## D16: When Immich or Pixelfed is still out of reach after the last try, does the group leave the Queue, or keep its place? [resolved 2027-01-02]

### Decision

Option 2, and the Inbox lists it. The user: "the group stays in the queue as unsent, and is flagged in the inbox as needs attention - go with the recommendation".

### Problem

Immich is down for a week. At 18:00 on Monday Cullgull cannot read Harbour fog's photos, and tries again after 5 minutes, 30 minutes and 2 hours. All of them fail, and nothing was posted. The same happens on Wednesday and Friday.

### Option 1: It Leaves The Queue

Harbour fog goes to Groups as failed. First frost follows on Wednesday, and Coast walk on Friday. Once Immich is back, you approve all three again, at the end of the Queue.

Pros
- A group that alone causes the trouble cannot hold up the others.

Cons
- A long outage takes one group out at each posting time, though nothing is wrong with them.

### Option 2: It Keeps Its Place

Harbour fog stays first and is tried again on Wednesday. The dates of the others move back. The Queue page says what was out of reach, and since when.

Pros
- Once Immich is back, the Queue carries on in your order without you.

Cons
- If one group alone could never be sent, say because its upload always times out, nothing would go out until you noticed.

### Recommendation

Option 2: an outage is not the group's fault, and the order is work you did.

## D17: If a posting time comes while you are editing the next group, does it go out as it stands? [resolved 2027-01-02]

### Decision

Option 2. The user: "go with the recommendation".

### Problem

A queued group stays approved while you edit it, and its text is saved as you type. At 17:59 you are rewriting Harbour fog's caption. At 18:00 the saved caption reads "Low tide, and nob". Cullgull cannot change a post once it is on Pixelfed.

### Option 1: It Goes Out As It Stands

Pixelfed shows "Low tide, and nob" at 18:00.

Pros
- Every post goes out on the minute.

Cons
- You have to delete the post on Pixelfed, and Cullgull never posts that group again.

### Option 2: It Waits Until Five Minutes After Your Last Change

You finish at 18:02, and Harbour fog goes out at 18:07.

Pros
- Half a sentence goes out only if you stop typing for five minutes.

Cons
- That post is a few minutes late.

### Recommendation

Option 2: a few minutes matter less than a broken caption nobody can correct.

## Assumptions

- Choosing another album takes every queued group it does not hold out of the Queue, since photos outside the album are never posted. No question is asked first, as the album is rarely changed. If it is changed often, the page needs to warn before it.
- After access expired, connecting the same account again starts the Queue again by itself, from the next posting time. The user did not pause it. If it should wait for "Resume", so that the user sees the new dates first, the change is small.
- Docker sets its clock right within a minute of the computer waking. If it stays behind, a posting time that passed during the sleep goes out late by as much, and Cullgull cannot tell.
- Immich gives an edited photo a new time of change only when the photo or its details change. If it does so by itself, a group leaves the Queue for no reason the user can see. Cullgull then has to compare the picture alone.

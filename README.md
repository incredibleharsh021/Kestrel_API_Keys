# Kestrel Keys

A clickable prototype for asking for, approving and turning off API keys at a fictional company of 500 people.

**Open it:** https://kestrelapikeys.vercel.app/ (no sign-in) · **Read the brief:** [brief.pdf](brief.pdf) (2 pages)

## In short

- **Problem:** creating a key helps the person who makes it, but turning it off is nobody's job. Kestrel has about 600 keys, and nobody can explain most of them.
- **Idea:** safe keys are approved by rules in 2 minutes. Risky ones go to a person. Every key gets one owner and an end date.
- **Why it could work:** if the official route is slow, people go around it. So people only review what could do real damage.
- **What this is:** a front-end prototype with made-up data. It creates no real keys, and its access rules show the design but don't protect anything. See [what's real](#whats-real-and-what-isnt).

**Try this first:** open *Try the examples* and choose *Far more access than needed*. It shows both the request and the decision.

---

## 1. The problem

| Today at Kestrel | Why it matters |
|---|---|
| Anyone with admin rights in a tool makes keys, about 40 a month in all, and tells nobody | Nobody knows what exists |
| About 600 keys, most with no known purpose or owner | Nobody dares turn them off |
| People leave and their keys keep working | Access outlives the job |
| A leaked key took 3 days to trace | Nobody knew what it reached or who could stop it |
| IT's last process took 5 days, and a personal key takes 2 minutes | A slow process makes the problem worse |

In a made-up sample of 32 keys, 22 have no confirmed owner, and 6 of the 8 with admin or company-wide access have none.

---

## 2. Product view

### Business rules

**Risk decides the route.** It comes from what the key can do and what data it reaches, never from who is asking.

| Risk | When | Who decides | Target | Ends or reviewed after |
|---|---|---|---|---|
| Low | Reads non-sensitive data, or only adds to one place | Nobody, it's automatic | 2 minutes | 1 year |
| Medium | Changes data, or reads sensitive data | Tool admin | 4 working hours | 6 months |
| High | Admin or company-wide access | Tool admin **and** security | 1 working day | 90 days |

```mermaid
flowchart LR
  A["Ask: four questions"] --> S{"Similar key exists?"}
  S -- "Yes, ask to share" --> O["Its owner decides"]
  O -- "Agrees" --> U["Use the existing key"]
  O -- "Says no" --> R
  S -- "Yes, but I want my own" --> T
  S -- "No, or a different job" --> R{"Risk"}
  R -- "Low" --> K["Key works: one owner, one end date"]
  R -- "Medium" --> T["Tool admin"]
  R -- "High" --> B["Tool admin and security"]
  T -- "Approve, or offer less" --> K
  B -- "Approve, or offer less" --> K
  T -- "Decline" --> X["Reason and next step"]
  B -- "Decline" --> X
  K --> E{"End date, or 90 days unused"}
  E -- "Renew or hand over" --> K
  E -- "Not needed" --> P["Off, can be restored for 30 days"]
  P --> D["Deleted, record kept"]
```

A second high-risk key for the same job still needs both approvers.

### Hard cases

| Case | What happens |
|---|---|
| Asks for far more than needed | The approver offers narrower access. The requester only has to accept |
| Production is broken | Tool admin and security are alerted together, with a 15-minute target. After 10 minutes an emergency approver can stand in. The key is temporary |
| Two admins answer at once | The first answer counts. The second person sees who decided |
| The only admin is away or late | Security covers |
| Someone asks for a key in their own tool | Somebody else decides |
| A live service depends on the key | Its date is a review, not an end. It keeps working until a person decides. Only a low-risk key that nothing depends on stops by itself |
| Turning off might break something | "Nobody knows" is treated as "yes", so a reason and a confirmation are needed |
| The owner leaves | Their manager is asked to name a new owner within 7 days. The key keeps working |
| A key is made outside the process | A weekly check finds it. The person has 7 days to register it, without blame |

### Priorities

Each feature was scored from 1 to 5 on impact and on ease, then multiplied.

- **Launch (15 or more):** request form with risk rules, approval screen, tracking and notifications, approver roles, urgent route, one register with search, weekly key check for three tools
- **Within 90 days (10 to 14):** handover when an owner leaves, team summary, turn-off reminders
- **Later (under 10):** leak scanning, AI summaries, cleaning up all 600 old keys, checks for every tool

The prototype also shows some second-phase features, so the whole life of a key is visible.

### How we'd know it's working

1. **Keys outside the register.** This is the failure warning. Two rises in a row mean people are going around the process.
2. **Time from form to working key.** Worrying if low risk takes over 5 minutes, or medium over 4 working hours.
3. **Active keys with a confirmed owner.** 31% in the sample. It should keep rising.

**The trade-off:** low-risk keys get no human check, and most old keys wait.

---

## 3. Roles, levels and powers

The level says how far someone's power reaches, not how senior they are. Level 4 is split three ways, so no single role can do everything.

| Role | Level | Reach | Can | Can't |
|---|---|---|---|---|
| Requester | 1 | Own keys | Ask, follow, renew, hand over. Turn off own low-risk keys that nothing depends on | Approve anything |
| Manager | 2 | Their team's keys | See team keys, name owners, turn off the team's low-risk keys that nothing depends on | Approve requests |
| Tool admin | 3 | Every key in their tool | Decide medium risk, decide high risk with security, offer less access, turn off any key in the tool | Decide their own request, or approve high risk alone |
| Emergency approver | 4 | Company, urgent requests only | See every key, approve an urgent request after 10 minutes without an answer | Decide normal requests, or turn keys off |
| IT | 4 | Company, people and rights only | Add people, mark leavers, give or remove approval rights, add tools | Approve keys, see other people's high-risk keys, or give rights to themselves |
| Security | 4 | Company, keys only | See every key, join high-risk decisions, cover for tool admins, stop any key | Approve high risk alone, or change who can approve |

Someone can hold two roles and gets both sets of powers, but never for their own request.

### Security rules

| Rule | What it prevents |
|---|---|
| Nobody decides their own request | Approving yourself |
| High risk needs two people from different roles | One mistake, or one stolen account |
| A one-time code for high-risk approvals and for giving approval rights | Someone using an unlocked laptop |
| IT controls who can approve, and security is told of every change | Quietly adding an approver |
| A tool's last approver can't be removed | Requests that nobody can answer |
| High-risk keys are hidden from people who aren't involved | Search becoming a map for attackers |
| Every action is kept in the key's or request's history | "Nobody knows who did it" |
| A leaked key is replaced first if something may depend on it, then stopped for good | Causing an outage while fixing a leak |

---

## 4. Technical view

### Architecture

Plain HTML, CSS and JavaScript. There is no build step, framework or server, so it opens from any static host or straight from a folder.

```mermaid
flowchart TB
  subgraph Browser
    I["index.html"] --> D["data.js<br/>made-up people, keys, requests"]
    D --> R["rules.js<br/>risk, permissions, actions, state"]
    R --> UI["ui.js<br/>pages, forms, routing"]
    UI -- "calls an action" --> R
    R <--> L[("localStorage<br/>shared by all windows")]
    L -- "storage event" --> UI
  end
  G["GitHub"] -- "push to main" --> V["Vercel"] --> I
```

| File | Job |
|---|---|
| `data.js` | The mock data, generated from a spreadsheet |
| `rules.js` | All business rules. It has no screens, so the rules can be read and tested alone |
| `ui.js` | Draws each page from the current state and calls `rules.js` |
| `style.css`, `figtree.woff2` | Look and font |

### What happens on a click

1. The address says who and where, for example `#/mei/decide/R-37`.
2. `ui.js` draws the page and remembers the version (`rev`) of the record it showed.
3. On a click, `change()` reads the latest copy from storage and compares versions.
4. If someone else changed the record, nothing is saved and the person sees what happened.
5. Otherwise the action runs, the history is updated, people are notified, and other open windows redraw.

### States

- **Request:** waiting, question, offer, share → approved, shared, declined or withdrawn
- **Key:** unlisted → active → paused → deleted. A leaked key goes to stopped, for good

### Where to look in `rules.js`

| Function | Decides |
|---|---|
| `riskOf` | Low, medium or high |
| `slotsOf`, `peopleFor` | Which approvals are needed, and who can give them |
| `canSee`, `canSeeReq` | Who can see a key or a request |
| `keyActs` | Which buttons a person gets on a key |
| `change` | Stops two people overwriting each other |
| `POWERS`, `levelOf` | The roles and levels shown on screen |

### Run it

```bash
git clone https://github.com/incredibleharsh021/Kestrel_API_Keys.git
cd Kestrel_API_Keys
python3 -m http.server 8080   # then open http://localhost:8080
```

Data stays in your browser. **Start over** resets it.

---

## What's real and what isn't

| Works in the prototype | A real product would need |
|---|---|
| Role switching without sign-in, for reviewers | Company sign-in |
| Permission rules in the browser, which anyone could bypass | The same rules enforced on a server |
| A version check in `localStorage` | The same check inside a database transaction |
| History in the browser | A log nobody can edit |
| A one-time code printed on screen | A real second factor |
| Made-up tools and keys | Connections to each tool, and a vault to deliver keys safely |

**Still weak:** personal keys are found within a week, not prevented. A leak is quick to trace only if the key is in the register. No real user has tested this yet.

The people, keys and numbers are fictional. The brief says where AI was used.

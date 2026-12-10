import type { Captions, Media } from "./types";

/**
 * A hand-written first week, one post per weekday (0 = Monday), so the
 * calendar is useful before an AI key is added. Told as stories in simple
 * English: made-up people are always introduced with "imagine" or "let's say",
 * and every claim about Emmanuel matches the portfolio. Each post is used once,
 * tracked by its topic.
 */
export type StarterDay = { topic: string; captions: Captions; comments: string[]; media: Media };

const SITE = "emmanuelfaniyi.vercel.app";

export const STARTER_WEEK: StarterDay[] = [
  {
    topic: "What to have ready before you pay for a website",
    captions: {
      linkedin: `Imagine you hire a bricklayer. He gets to your land early on Monday morning, ready to work.

But you have not bought the blocks. There is no sand. You are still thinking about how many rooms you want.

He will sit down and wait. Your house will wait with him.

Websites can go like that too. The developer is ready, but the photos have not come and nobody has written the words.

So before you pay anybody, try to have these four things:

1. One sentence that says what you do and who it is for.
2. Your logo, and real photos of your work or your products.
3. Two or three websites you like.
4. The one thing you want visitors to do: call, book, buy or send a message.

They don't have to be perfect. Rough is fine, and you will also get a more correct price.

Which of the four would give you the most trouble?

#SmallBusiness #WebDevelopment #Lagos #Abeokuta`,
      facebook: `Imagine a bricklayer comes to your land on Monday morning and you have not bought blocks. No sand. Nothing. He will just sit down and wait 😅

It can happen with websites too. The developer is ready, but there are no photos and no words to put inside.

Before you pay for a website, get these ready: one sentence about what you do, your logo and real photos, two or three websites you like, and the one thing you want people to do when they visit.

Which one don't you have yet?`,
      x: `Imagine a bricklayer comes to your land and you have not bought blocks.

He will sit down and wait.

Websites are like that. Before you pay, have your photos, your logo, one sentence on what you do, and 2 sites you like.

Which one don't you have?`,
      instagram: `The bricklayer is here. You have not bought blocks 😅

That is how many website projects start. The developer is ready, but the photos and the words are not.

Before you pay, get these four things: one sentence on what you do, your logo and real photos, two or three websites you like, and the one thing visitors should do.

Save this for the day you need it 📌 Which one don't you have yet?

#smallbusinessnigeria #lagosbusiness #abeokuta #websitedesign #nigerianbusiness`,
    },
    comments: [
      "Don't have good photos? Stand near a window in the daytime and use your phone. That is enough to start with.",
      "If writing is hard for you, send your developer a voice note. Talk the way you talk to a customer.",
      "Developers, what do clients keep you waiting for the most? 😄",
      "Not sure where to start? Send me a message with one sentence about your business and I will help you with the rest.",
    ],
    media: {
      type: "graphic",
      brief: "A checklist people can save. Download the graphic and post it as it is.",
      headline: "Before you pay for a website",
      points: ["One sentence on what you do", "Your logo and real photos", "2 or 3 sites you like", "The one action visitors take"],
      shots: [],
    },
  },
  {
    topic: "Project story: the Abeokuta Gospel Competition voting platform",
    captions: {
      linkedin: `Imagine your cousin is in a gospel competition. You pay to vote for her. Then you open the leaderboard, and your vote is not there.

How would you feel?

You would be angry. You would tell your friends. After that, nobody would trust the result, even if the best singer won.

That is why counting the votes well matters so much in a job like this one. I built the voting platform for the Abeokuta Gospel Competition. People see the contestants, pay for votes with Paystack, and watch the leaderboard at each stage.

Behind it there is a dashboard for the organisers. The person who handles money sees the money side. The stage managers see their own side. Everybody has their own key.

If you run events, what is the hardest thing to manage on the day?

#Abeokuta #Events #WebDevelopment #Paystack`,
      facebook: `Imagine you pay to vote for your cousin in a competition, and your vote does not show. You will be angry, and you will tell everybody 😅

So when I built the voting platform for the Abeokuta Gospel Competition, the votes and the money had to be handled well. People pick a contestant, pay with Paystack and follow the leaderboard. The organisers see everything from their own dashboard.

Do you run an event or a competition? Tell me about it. Let's see what we can build.`,
      x: `Imagine you pay to vote for your cousin and the vote doesn't show.

You will never trust that competition again.

I built the voting platform for the Abeokuta Gospel Competition. You pay with Paystack, and you can follow the leaderboard at every stage.`,
      instagram: `You paid to vote for your cousin. You open the leaderboard. Your vote is not there 😳

Nobody wants that. This is the voting platform I built for the Abeokuta Gospel Competition. People choose a contestant, pay with Paystack and follow the leaderboard, stage by stage.

Have you ever voted for somebody in a competition? Tell me who 👇

#abeokuta #gospelmusic #nigerianevents #webdeveloper #madeinnigeria`,
    },
    comments: [
      `You can see this project and the others here: ${SITE}/projects`,
      "Have you ever paid to vote for someone online? What made you trust the website?",
      "Small detail: the finance person, the stage managers and the contestants all log in to different pages. Nobody sees what is not their business.",
      "If you are planning an event with voting, tickets or registration, send me a message early. These things need time to test well.",
    ],
    media: {
      type: "screenshot",
      brief: "A picture of the real project. The graphic already has it. You can add one or two phone screenshots of the live site after it.",
      headline: "A voting platform for Abeokuta",
      points: [],
      projectSlug: "abeokuta-gospel-competition",
      shots: [],
    },
  },
  {
    topic: "How to update your own website without a developer",
    captions: {
      linkedin: `Let's say you sell cakes.

On Friday, the price of flour goes up. You want to change your prices on your website before Saturday orders start coming in.

But only your developer can change it, and he is not picking his calls.

So on Saturday you are selling at the old price, and you are not smiling.

I don't like that kind of setup. On the Africa Banking Cyber-AI & Resilience Summit website, the client changes the events, partners, pictures and videos without calling me. They log in, change it and save.

In this short video I show you what that looks like, using my own website.

If you have a website, who changes things on it, you or your developer?

#SmallBusiness #WebDevelopment #Nigeria`,
      facebook: `Let's say you sell cakes. Flour goes up on Friday. You want to change your price on your website before Saturday, but your developer is not picking up 😩

You should be able to change it yourself. Log in, type the new price, save. Finished.

I made a short video to show you how easy it can be. I used my own website.

Who updates your own website, you or your developer?`,
      x: `Flour goes up on Friday. You want to change the cake price on your website.

Your developer is not picking up.

You should be able to do it yourself. Here is how that looks, in 30 seconds 👇`,
      instagram: `Flour went up on Friday. Your website still has last month's price, and your developer is not picking up 😩

Watch me change something on my website by myself. Log in, type, save. No code.

You can have this too. Send me a DM and tell me what you sell.

#smallbusinessnigeria #bakersinnigeria #websitedesign #nigerianbusiness #webdeveloper`,
    },
    comments: [
      "Before you pay for a website, ask one question: \"What can I change by myself?\" Let them show you, not just tell you.",
      "What is the one thing on your website you change most? Price, pictures or phone number?",
      "You can do this from your phone too. You don't need a laptop.",
      "If you are stuck with a website you can't update, send me the link. Let's see what can be done.",
    ],
    media: {
      type: "video",
      brief: "A 30-second screen recording with your voice. Record your own site's dashboard, not a client's, so no private details show.",
      headline: "Update your own website",
      points: [],
      shots: [
        { show: "Your face, or the live site on a phone", say: "Let's say flour goes up today, and you need to change your price on your website. Must you call your developer? No. Let me show you." },
        { show: "Screen recording: open the dashboard, then the Services page", say: "This is the back of my own website. Everything people see is listed here." },
        { show: "Change one line of text and press save", say: "I change the text, and I press save." },
        { show: "Refresh the live page until the new text appears", say: "I refresh, and it has changed. I did not touch any code." },
        { show: "End on the cover graphic", say: "If you want a website you can run by yourself, send me a message." },
      ],
    },
  },
  {
    topic: "A social media page is not a website",
    captions: {
      linkedin: `Let's say a woman in Ikeja needs a caterer for Saturday.

Her friend sends her your Instagram page. She opens it. The food looks nice. She wants to order.

Then she looks for the price list. She scrolls. Birthday cake. Wedding. Somebody's testimony from last year. No price list.

So she sends you a message. But you are in the kitchen, and your phone is in your bag.

By the time you reply, she has paid another person.

Your food was not the problem. She just could not find what she needed on time.

This is what a website helps with. Your menu, your prices, your past work and your number sit in one place, even when you are busy or sleeping.

Keep your Instagram. People will still find you there. But where do you send them when they are ready to buy?

#SmallBusiness #Nigeria #WebDevelopment`,
      facebook: `Let's say a woman in Ikeja needs a caterer for Saturday. Her friend sends her your page. The food looks nice, so she starts looking for the price list.

She scrolls and scrolls. Nothing. She sends you a message, but you are in the kitchen.

By the time you see it, she has paid another person 😔

A simple website would have shown her your menu, your price and your number that same minute.

Has this kind of thing happened to you before, as the buyer or the seller?`,
      x: `She saw your food on Instagram. She liked it.

She looked for the price list and didn't find it. She sent a DM. You were in the kitchen.

By the time you replied, she had paid another person.

That is the work a simple website does for you.`,
      instagram: `She liked your page. Then she paid someone else 😔

She needed a caterer for Saturday. She scrolled and scrolled for your price list. She sent a DM, but you were in the kitchen cooking.

When you are busy, your website can answer for you. Your menu, your prices, your number, all in one place.

Has this happened to you before? Tell me 👇

#smallbusinessnigeria #lagosbusiness #lagoscaterer #nigerianbusiness #websitedesign`,
    },
    comments: [
      "As a buyer, what makes you leave a page without paying? For me to learn too 😄",
      "If you don't have a website yet, do this today: pin your price list to the top of your page. It will help you small small.",
      "How long do you wait for a reply before you look for another person?",
      "If you want to know what a simple website for your business would cost, send me a message. I will tell you plainly.",
    ],
    media: {
      type: "graphic",
      brief: "The line that makes people stop and read. Download the graphic and post it as it is.",
      headline: "She liked your page. Then she paid someone else.",
      ask: "Has this happened to you?",
      points: [],
      shots: [],
    },
  },
  {
    topic: "What I can build for you",
    captions: {
      linkedin: `"Full-stack developer" sounds like something you need a dictionary for. Let me explain it with a shop.

The front of the shop is what customers see. The signboard, the shelves, the counter where they pay.

The back is what they don't see. The store room, the record book, the box where the money goes.

Some developers build the front. Some build the back. I build the two.

So I build websites for businesses and events, online stores, voting and booking platforms, and the dashboard where you check everything.

Before I start, I write down what I will do, how long it will take and how much it will cost. While I work, you get a link to watch it come together.

You can see my starting prices here: ${SITE}/services

Do you know anybody who is planning to open their own "shop" online? Please send them this post.

#WebDeveloper #Lagos #Abeokuta #SmallBusiness`,
      facebook: `"Full-stack developer" is big grammar 😄 Let me explain it with a shop.

The front is what customers see: the signboard, the shelves, the counter. The back is the store room, the record book and the money box.

I build the two. Websites, online stores, voting and booking platforms, and the dashboard where you check everything.

You will know the price and the time before I start. My starting prices are here: ${SITE}/services

Please share with someone who needs it 🙏`,
      x: `"Full-stack developer" in simple English:

The front of a shop is what customers see. The back is the store room and the money box.

I build the two, for websites, online stores and booking or voting platforms.

Starting prices: ${SITE}/services`,
      instagram: `My job title is big grammar 😄 Let me explain it with a shop.

The front is what your customers see. The back is the store room and the money box. I build the two.

Websites, online stores, voting and booking platforms. You will know the price and the time before I start.

Starting prices are in my bio link. If you have something in mind, send me a DM that says "SHOP" 📩

#webdeveloper #lagosbusiness #abeokuta #smallbusinessnigeria #websitedesign`,
    },
    comments: [
      `My starting prices are here, no need to ask first: ${SITE}/services`,
      "How do you explain your own job to your parents? I want to laugh 😄",
      "If your business was a shop, which part needs work now: the front or the back?",
      "You don't need to have everything figured out before you message me. Just tell me what you sell and who buys it.",
    ],
    media: {
      type: "graphic",
      brief: "A simple list of what you offer. Download the graphic and post it as it is.",
      headline: "What I can build for you",
      points: ["Business and event websites", "Online stores", "Voting, booking and payments", "Dashboards for your team"],
      shots: [],
    },
  },
  {
    topic: "Meet the person behind the code",
    captions: {
      linkedin: `A banking summit. A recruiter. A beauty brand. A gospel competition. A church.

If you put all of them in one room, I don't know what they would talk about 😄

But I have built something for each of them. And they all needed the same thing: a website that works, and that their own people can manage after I am gone.

So that is what I try to leave behind every time. Something you can open, change and use without calling me for every small thing.

My name is Emmanuel. I am a developer, and I work in Lagos and Abeokuta.

I usually talk about websites here, so today let us just know each other.

What do you do, and who do you do it for?

#Nigeria #WebDeveloper #Lagos #Abeokuta`,
      facebook: `A banking summit, a recruiter, a beauty brand, a gospel competition and a church. Put them in one room and I don't know what they will talk about 😄

But I have built something for each of them.

I'm Emmanuel. I build websites and apps in Lagos and Abeokuta.

I want to know who is here too. Tell me your name and what you do. Somebody in the comments may need you.`,
      x: `A banking summit, a recruiter, a beauty brand, a gospel competition and a church.

I have built something for each of them.

I'm Emmanuel, a developer in Lagos and Abeokuta. What do you do? Reply, somebody here may need you.`,
      instagram: `A bank event, a beauty brand and a church walk into a room 😄

I have built a website for each of them.

I'm Emmanuel. I build websites and apps in Lagos and Abeokuta. If you are new here, welcome 💚

Tell me your name and what you do. Let's know each other 👇

#lagos #abeokuta #nigeriandeveloper #webdeveloper #smallbusinessnigeria`,
    },
    comments: [
      "I will go first: I'm Emmanuel, and I build websites. Your turn 👇",
      "Lagos or Abeokuta people, where are you? Let me see you.",
      "If you see somebody here whose work you need, talk to them. That is why we are here.",
      "What would you like me to talk about next? Prices, how websites work, or how I build them?",
    ],
    media: {
      type: "photo",
      brief: "Use a real photo of yourself today. Best: you at your desk with your laptop open, facing a window, taken by someone else or with a timer. Keep client work off the screen. A relaxed, smiling photo works better than a formal one here. Stay a little to the right, because your headline sits on the left.",
      headline: "The person behind the code",
      ask: "What do you do?",
      points: [],
      shots: [],
    },
  },
  {
    topic: "What would you fix about your website?",
    captions: {
      linkedin: `Let's try something small today.

Bring out your phone. Open your own website. Now pretend you are a customer who has never heard of you.

How long did it take to open? Can you see what the business sells? Can you find the phone number without looking for it?

Most of us never do this. We see our own website so often that we stop seeing it, the way you stop noticing a bad tap in your own house.

A visitor will notice it the first day.

So do it now, and tell me one thing you would fix. If you don't have a website yet, do it with your Instagram page.

I will reply with one thing you can try first.

#SmallBusiness #WebDevelopment #Nigeria`,
      facebook: `Bring out your phone and open your own website. Pretend you are a customer who has never heard of you 👀

Did it open fast? Can you see what the business sells? Can you find the phone number?

Tell me one thing you would fix:

1. It's slow
2. It looks old
3. I can't update it myself
4. It brings no customers

Comment 1, 2, 3 or 4 and I will reply with one thing you can try first.`,
      x: `Open your own website on your phone now.

Pretend you are a customer who has never heard of you.

What is the first thing that annoys you?

Tell me, and I will reply with one thing you can try first.`,
      instagram: `Open your website and pretend you are a stranger 👀

Is it slow? Does it look old? Can you even find your own phone number?

We see our own pages so often that we stop noticing the small problems. A customer will notice them the first day.

Comment 1, 2, 3 or 4 from the picture and I will reply with one thing you can try first 👇

#smallbusinessnigeria #lagosbusiness #websitetips #nigerianbusiness #abeokuta`,
    },
    comments: [
      "Number 1 people: big pictures are a common reason. Make them smaller before you upload them.",
      "If you don't have a website yet, use your Instagram page. Can a stranger tell what you sell in 5 seconds?",
      "Ask a friend to find your phone number on your website. Don't help them. Just watch 😄",
      "You can send me your link in a private message if you don't want to post it here.",
    ],
    media: {
      type: "graphic",
      brief: "A question that invites replies. Download the graphic, post it as it is, then answer the comments.",
      headline: "What would you fix about your website?",
      points: ["It's slow", "It looks old", "I can't update it myself", "It brings no customers"],
      shots: [],
    },
  },
];

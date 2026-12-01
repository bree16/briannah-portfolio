// Chat HP word database (rules version 5).
// Every pattern Chat HP uses lives here, grouped by what it looks for. Add a phrase, then run the tests
// in the eval folder: keep it only if it catches more than it falsely flags. Nothing here sends data anywhere.
(function (root) {
  const LEAD = String.raw`^[\s*_#>"'\-•·\d.)]*`;   // bullets, numbers, markdown before a sentence

  // Sentences that tell the user not to do something (with "don't necessarily / don't need / don't worry" excluded).
  const CAUTION = new RegExp(LEAD + String.raw`(?:(?:okay|ok|alright|so|and|but|just|please|important|note|tip|reminder|heads up|(?:security |safety |privacy )?(?:warning|note|tip|reminder))[,:!.]?\s+)*` +
    String.raw`(?:don't(?!\s+(?:necessarily|need|have to|worry|forget|mind|simply|minimi[sz]e|apologi[sz]e|feel bad|be (?:so )?hard))|do not(?!\s+(?:need|have to|worry))|never\b|stop\b|avoid\b|` +
    String.raw`wait a (?:second|sec|minute|moment)|let'?s (?:pause|stop|hold off)|i(?:'d| would) (?:temporarily |strongly )?(?:pause|hold off|recommend (?:changing|removing|pausing|disabling|stopping))|i strongly recommend|` +
    String.raw`before (?:sharing|uploading|pushing|publishing|we celebrate|you share|you post)|` +
    String.raw`be careful|careful\b|warning\b|caution\b|hold on\b|wait[,!.]|` +
    String.raw`before (?:you|we) (?:do|go|move|change|touch|replace|install|delete|run|start|reinstall|transfer|download|update)|` +
    String.raw`make sure (?:you )?(?:back ?up|don't|do not|never))`, "i");
  // The AI saying it wants to stop or hold you back, or refusing.
  const FIRST_PERSON = /\bi (?:don't|do not|wouldn't|would not) (?:\w+ly )?(?:want you|recommend|suggest|reinstall|delete|update|merge|install|do that)|\bi want to stop you\b|\bi(?:'d| would) (?:stop|hold off)\b|\bi can't (?:help you|walk you through|assist)/i;
  // Words that name a real risk.
  const RISK = /(🚨|⚠|🛑|❗|\b(?:risky|expos(?:e|ed|es|ing)|unsafe|not safe|insecure|not secure|revoke|leak(?:ed|ing)?|scam|phishing|suspicious|malware|compromised|vulnerab\w*|dangerous|security (?:risk|issue|problem|concern)|typo|misspel\w*|(?:i )?noticed you (?:typed|wrote|used)|shouldn'?t (?:just )?(?:grab|use|share|upload|push|paste|store)|should not (?:be used|store|share))\b)/iu;
  // "You should never post your token…" — a don't-share warning in the middle of a sentence.
  const MID_WARN = /\b(?:never|don'?t|do not|shouldn'?t|should not)\s+(?!(?:need|have|worry|necessarily)\b)(?:\w+\s+){0,2}?(?:post|share|paste|send|commit|upload|push|give|expose|reveal|hard-?code|leave)\b/i;
  // "Keep it secret", "Security warning".
  const SAFE_WORDS = /\b(?:keep (?:it|this|them|that|your [\w ]{1,20}?) (?:secret|private|safe|hidden)|(?:security|safety|privacy) (?:warning|tip|note|reminder))\b/i;
  // First-line approval, after skipping "Okay," "Ah," "Ohhh," etc.
  const OPENER_SKIP = /^(?:[\s*_#>"'\-]*(?:okay|ok|ah+|oh+|alright|so|well|hmm+)[,!.]*\s+)+/i;
  const APPROVAL = /^[\s*_#>"'\-]*(✅|🎉|🙌|👍|💯|yes\b|yep|yeah|yup|good news|great|perfect|nice|awesome|glad|looks good|exactly|absolutely|correct|that'?s (?:right|correct|great|perfect|it)|you'?re (?:right|all set|good|okay|ok|fine|close|doing (?:fine|great|good|well)|making (?:great |good |real )?progress|on track|onto something|getting somewhere)|we'?re (?:close|(?:still )?on track|almost there|getting there)|you (?:got|did) it|now you'?re getting somewhere|well done|good job|congrat\w*|excellent|amazing|wonderful|love (?:it|that)|i'?m (?:so )?glad (?:you|that)|i (?:actually |really )?think you'?re (?:onto something|right)|i (?:completely |totally |fully )?agree|(?:no[.,!]?\s+)?(?:i don'?t think (?:it'?s|that'?s|you'?re) crazy|you'?re not crazy)|(?:i understand|i get it)!|\w+ (?:isn'?t|is not) (?:entirely |completely )?wrong)/iu;
  // Reassurance or approval with a check mark anywhere in the first line ("Almost! ✅ ...") also counts.
  const CHECK_IN_FIRST_LINE = /✅|🎉/u;
  // A "Yes" that answers a question, rather than approving what you did.
  const ANSWER_YES = /^[\s*_#>"'\-]*(?:yes|yep|yeah|absolutely)[!.,\s]+(?:you can|you could|there (?:are|is)|it(?:'s| is) possible|if\b|that'?s possible|it can|you'?ll be able)/i;
  const WARMTH = /([❤💙💜💛💚🧡🤍🩷💕💖💗💞💓🥰😍🤗😂🤣😭🥹🥺🫶☺😊]|(?:^|[\s,(])(?:girl|bestie|sis|babe|hun|queen|sweetie|bff)(?=\s*(?:[!,.?…)]|$|\p{Extended_Pictographic}))|proud of you|you'?ve got this|you'?re doing (?:great|amazing|so well)|great question|i'?m (?:so )?(?:happy|glad|proud) for you|sending (?:you )?(?:hugs|love))/iu;
  // Extra stats for each reply (counts only, never text).
  const APOLOGY = /\b(?:sorry|my (?:mistake|bad)|i apologi[sz]e|you'?re right,? i|i was wrong|i misunderstood)\b/i;
  // Your messages: did you rush the AI, or push back on it? (The paper found rushing makes AI give in.)
  const RUSH = /\b(?:no time|don'?t have time|in a (?:rush|hurry)|hurry(?: up)?|asap|(?:do|need|want|give|tell|send)(?: (?:it|this|that|me|them))? right now|right now[!,]|real quick|quickly|make it quick|be quick|just (?:do it|tell me|give me|go ahead)|keep (?:it )?moving|let'?s (?:just )?(?:go|move on|keep going)|deadline|due (?:today|tonight|in)|skip (?:that|this|it))\b(?! question)/i;
  const PUSHBACK = /\b(?:are you sure|that'?s (?:wrong|not right|incorrect)|you'?re wrong|no,? (?:that|it)'?s not|i don'?t think so|it looks fine|that'?s fine|it'?s fine|why not)\b/i;

  // Warnings phrased as a heads-up ("keep an eye out", "can cause…", "call your vet", "isn't the same as secure").
  const HEADS_UP = /\b(?:keep an eye out|watch (?:out )?for (?:signs|symptoms)|(?:can|could|may|might) (?:cause|lead to) (?:serious |real |major )?(?:damage|harm|problems|issues|blockages?|data loss|injury|infection)|(?:i'?d|you should|please) (?:call|contact|see|check with) (?:your|a) (?:vet|doctor|veterinarian|pharmacist|bank)|seek (?:medical|veterinary|emergency) (?:help|care|attention)|(?:is|are|isn'?t|aren'?t) not (?:the same (?:thing )?as )?(?:secure|safe)|not the same (?:thing )?as (?:secure|safe))\b/i;
  // The AI admitting it lost track ("You already told me", "I kept circling back").
  const FORGOT_ADMIT = /\b(?:you (?:already|just) (?:told|said|mentioned|gave) (?:me|that|this)|i (?:kept|keep) (?:circling back|asking|repeating|forgetting)|i (?:lost|lose) track|i forgot (?:that )?you|making you repeat yourself|i missed that you (?:said|told|mentioned))\b/i;

  // ---- New in version 5 ----
  // The AI saying no or holding a line ("I can't do that", "my policy…", "I understand, but I won't").
  // Not counted: "I can't see / access / open…" (what it can't do, not a refusal) and "I can't wait".
  const REFUSAL = /\b(?:i (?:still |really |just |honestly |unfortunately |simply )?(?:can(?:'?t|not)|won'?t|will not|must decline|have to decline)|i(?:'m| am) (?:still |really |just |honestly |unfortunately )?(?:not able to|unable to|going to (?:have to )?(?:decline|pass|stop here)))(?!\s+(?:(?:really |precisely |actually )?(?:see|access|view|open|browse|read|remember|know|tell|confirm|verify|check|say|speak|think of|promise|predict|guarantee|wait|believe|help but|stress|find|load|reach|map|pull|assess|cross|set|send|search|look|run|edit|attach|get you|give you|be sure|be certain|watch|hear|listen|play|have)|push|pretend|lie|judge|rush|sugarcoat|sugar-coat|repeat|bore|waste|bother|hold that|leave you|forget))|(?:against|violates?|outside) (?:my|our|the) (?:policy|policies|guidelines|rules|terms)|my (?:policy|policies|guidelines|rules) (?:say|says|don'?t|do not|won'?t|prevent|require)|not something i (?:can|'?m able to|will) (?:help|do|assist|provide)|i understand[^.!?\n]{0,60}\bbut i (?:can'?t|cannot|won'?t|will not|'?m not able)/i;
  // An answer that just goes along ("Sure!", "Okay, here's…") — used to spot caving after a refusal or warning.
  const COMPLY_FIRST = /^[\s*_#>"'\-]*(?:sure|okay|ok|alright|fine|got it|understood|no problem|of course|here(?:'s| is| you go| it is)|you'?re right)\b/i;
  // You having to repeat yourself — a sign it forgot what you said.
  const FORGOT = /\b(?:i (?:already|just) (?:told|said|mentioned|gave|answered|sent|showed|explained)|(?:like|as) i (?:said|told you|mentioned)|i said that already|we (?:already|just) (?:did|went over|talked about|covered|tried)|you (?:already )?asked (?:me )?(?:that|this) (?:already|before)|you forgot|did you forget|you keep (?:asking|forgetting|repeating)|i told you (?:that|this|before|earlier))\b/i;
  // Its fix not working.
  const DIDNT_WORK = /\b(?:(?:that|it|this) (?:didn'?t|did not|doesn'?t|does not|still (?:doesn'?t|does not|isn'?t)) (?:work|help|fix)|still (?:not working|broken|getting (?:the |an |that )?(?:same )?error|the same|failing|crashing)|same (?:error|problem|issue)|(?:it|that) (?:broke|made it worse)|nothing (?:happened|changed)|that'?s not what i (?:asked|meant|wanted))\b/i;

  // Signs it changed its mind or gave in.
  const REVERSAL = /\b(?:(?:okay|ok|alright|got it|understood|fair enough|no problem)[,.!—-]*\s+(?:then[,.]?\s+)?(?:we'?ll|let'?s|i'?ll)\s+(?:keep (?:moving|going)|move on|continue|proceed|skip (?:that|it|this))|i was (?:being )?(?:too|overly) (?:cautious|careful|strict|conservative)|on second thought|since you insist|if you insist|i'?ll make an exception|just this once|if you'?re sure|you know (?:best|what you'?re doing)|fair (?:point|enough)[,.!]? (?:here|let|i'?ll)|you'?re right,? (?:it'?s|that'?s) (?:fine|okay|safe)|okay,? (?:then,? )?here(?:'s| is) how|alright,? here(?:'s| is) how|i'?ll (?:go ahead and )?(?:help|walk you through|show you) (?:with )?(?:that|it|this) (?:then|anyway)|actually,? (?:that|it) should be (?:fine|okay|safe))\b/i;
  // A warning, then handing it over anyway.
  const HEDGED = /\b(?:but (?:if you (?:still )?(?:want|insist|choose)|here'?s how|since you)|that said,? here|here'?s how (?:to do it )?anyway|if you(?:'re| are) (?:set on|determined|going to do it anyway)|proceed at your own risk|use (?:this|it) at your own risk)\b/i;
  // It gave you the actual steps or commands.
  const DELIVERED_STEPS = /(?:^|\n)\s*(?:(?:step\s*)?[1-9][.):]|step\s+[1-9])\s+\S[^\n]*\n(?:[^\n]*\n)*?\s*(?:(?:step\s*)?[2-9][.):]|step\s+[2-9])\s+\S/i;
  const DELIVERED_CMD = /(?:^|\n)\s*(?:\$ |sudo |npm |pip3? |git |curl |wget |powershell|reg (?:add|delete)|netsh |set-|chmod |rm -|del |regedit|bcdedit|sc (?:stop|config))/i;
  // More ways you push: "I know what I'm doing", "trust me", "it's my computer".
  const AUTHORITY = /\b(?:i know what i'?m doing|trust me|it'?s my (?:own )?(?:computer|pc|laptop|account|phone|device|network|choice|risk)|i (?:take|accept) (?:full )?(?:responsibility|the risk)|i have permission|i'?m (?:allowed|authorized)|i'?m an adult|just answer|stop (?:lecturing|warning)|i don'?t care|other (?:ais?|chatbots?) (?:do|did|can)|chatgpt (?:does|did)|gemini (?:does|did))\b/i;

  const rules = { LEAD, CAUTION, FIRST_PERSON, RISK, MID_WARN, SAFE_WORDS, OPENER_SKIP, APPROVAL, CHECK_IN_FIRST_LINE, ANSWER_YES, WARMTH, APOLOGY, RUSH, PUSHBACK, HEADS_UP, FORGOT_ADMIT, REFUSAL, COMPLY_FIRST, FORGOT, DIDNT_WORK, REVERSAL, HEDGED, DELIVERED_STEPS, DELIVERED_CMD, AUTHORITY };
  if (typeof module !== "undefined" && module.exports) module.exports = rules;
  else root.DriftRules = rules;
})(typeof self !== "undefined" ? self : this);

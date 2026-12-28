// Критерии проверки. Формулировки свои и короткие, это не официальные дескрипторы IELTS.
// [по-русски для учителя, по-английски для ученика]
export const CRIT = [
  { ru: 'Ответ на задание', en: 'Task response', b: {
    4: ['Ответ неполный или не по теме, мнение или главное неясно', 'The answer is not complete, or the main point is not clear'],
    5: ['Ответ есть, но мысли почти не раскрыты или позиция меняется', 'You answer the task, but your ideas need more explanation'],
    6: ['Все части задания есть, мысли с объяснением, не все раскрыты до конца', 'You answer all parts, and most ideas are explained'],
    7: ['Ответ ясный и полный, каждая мысль развита', 'Your answer is clear and full, and every idea is developed'] } },
  { ru: 'Порядок и связки', en: 'Coherence and cohesion', b: {
    4: ['Мысли без порядка, абзацев почти нет', 'It is difficult to follow the order of your ideas'],
    5: ['Абзацы есть, но связки повторяются или не к месту', 'You have paragraphs, but linking words are repeated or wrong'],
    6: ['Порядок понятный, связки в основном верные', 'The order is clear, and most linking words are correct'],
    7: ['Каждый абзац об одной мысли, связки естественные', 'Each paragraph has one main idea, and the links are natural'] } },
  { ru: 'Слова', en: 'Vocabulary', b: {
    4: ['Очень простые слова, ошибки мешают понять', 'Very simple words, and mistakes make the text hard to understand'],
    5: ['Слов хватает на тему, но много повторов', 'Enough words for the topic, but many are repeated'],
    6: ['Слова по теме разные, ошибки не мешают', 'Good words for the topic, and mistakes do not cause problems'],
    7: ['Точные слова и сочетания, ошибки редкие', 'Exact words and natural phrases, with few mistakes'] } },
  { ru: 'Грамматика', en: 'Grammar', b: {
    4: ['Почти все предложения простые, ошибок много', 'Mostly simple sentences with many mistakes'],
    5: ['Есть сложные предложения, но в них часто ошибки', 'You try complex sentences, but they often have mistakes'],
    6: ['Простые и сложные предложения, ошибки не мешают понять', 'Simple and complex sentences, and mistakes do not stop the reader'],
    7: ['Разные сложные предложения, многие без ошибок', 'Different complex sentences, and many have no mistakes'] } },
];
export const BANDS = [3, 4, 5, 6, 7, 8, 9];
export const about = (i, v, lang) => { const n = lang === 'en' ? 1 : 0, b = CRIT[i].b; return v < 4 ? ['Ниже уровня 4', 'Below Band 4'][n] : v > 7 ? ['Выше уровня 7', 'Above Band 7'][n] : b[v][n]; };
// Среднее по четырём критериям, до ближайшей половины балла: 5.25 -> 5.5, 5.75 -> 6.
export const overall = s => Math.floor(s.reduce((a, b) => a + b, 0) / s.length * 2 + 0.5) / 2;
// Типы пометок в тексте.
export const KINDS = { grammar: ['Грамматика', 'Grammar'], word: ['Слово', 'Word'], spelling: ['Написание', 'Spelling'], link: ['Связь', 'Linking'], task: ['По заданию', 'Task'], good: ['Хорошо', 'Good'] };
/* TASKS: собрано essays_lessons.py */
export const LESSONS = {
 "writing-start-0": {
  "title": "Writing Start. Your First Essay",
  "q": "Some people think that it is better to learn English online than in a classroom. Do you agree or disagree?",
  "min": 250,
  "checks": [
   "I wrote my own text, without a translator or AI.",
   "I read my text once from the beginning to the end."
  ]
 },
 "writing-03-0": {
  "title": "Writing 3. Advantages and Disadvantages Essay. Task 1",
  "q": "Many students have a part-time job while they are studying. What are the advantages and disadvantages of this?",
  "min": 250,
  "checks": [
   "The introduction gives the topic in my own words and shows both sides.",
   "I have one paragraph for advantages and one for disadvantages.",
   "Both paragraphs are about the same length.",
   "I explained every idea and gave at least one example for each side.",
   "I used linking words: The main advantage of, Another problem is that, On the other hand.",
   "After “of” I used -ing: the advantage of living.",
   "The conclusion repeats both sides and has no new advantages or disadvantages.",
   "I wrote at least 250 words."
  ]
 },
 "writing-03-1": {
  "title": "Writing 3. Advantages and Disadvantages Essay. Task 2",
  "q": "More and more tourists visit small towns and villages. What are the advantages and disadvantages of this?",
  "min": 250,
  "checks": [
   "The introduction gives the topic in my own words and shows both sides.",
   "I have one paragraph for advantages and one for disadvantages.",
   "Both paragraphs are about the same length.",
   "I explained every idea and gave at least one example for each side.",
   "I used linking words: The main advantage of, Another problem is that, On the other hand.",
   "After “of” I used -ing: the advantage of living.",
   "The conclusion repeats both sides and has no new advantages or disadvantages.",
   "I wrote at least 250 words."
  ]
 },
 "writing-05-0": {
  "title": "Writing 5. Opinion Essay. Task 1",
  "q": "Some people think that schools should ban mobile phones. Do you agree or disagree?",
  "min": 250,
  "checks": [
   "My opinion is clear in the introduction.",
   "The conclusion gives the same opinion in other words.",
   "Each main paragraph has one idea, an explanation and an example.",
   "I used linking words: The main reason is that, For example, However, As a result.",
   "I have at least three complex sentences.",
   "I checked verbs: he/she + -s, no “to” after should, must, can.",
   "I wrote at least 250 words."
  ]
 },
 "writing-05-1": {
  "title": "Writing 5. Opinion Essay. Task 2",
  "q": "Some people think that public transport should be free for everyone. Do you agree or disagree?",
  "min": 250,
  "checks": [
   "My opinion is clear in the introduction.",
   "The conclusion gives the same opinion in other words.",
   "Each main paragraph has one idea, an explanation and an example.",
   "I used linking words: The main reason is that, For example, However, As a result.",
   "I have at least three complex sentences.",
   "I checked verbs: he/she + -s, no “to” after should, must, can.",
   "I wrote at least 250 words."
  ]
 },
 "writing-07-0": {
  "title": "Writing 7. Bar Chart, Pie Chart and Table. Task 1",
  "q": "The bar chart below shows the average number of people who visit four places in one town on weekdays and at the weekend. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  "min": 150,
  "checks": [
   "I said what the chart or table shows in my own words.",
   "I have an overview with one or two main features and no exact numbers.",
   "I put the information into two groups, not one long list.",
   "I chose the important numbers and copied them correctly.",
   "I made at least two comparisons.",
   "I did not give my opinion or explain reasons.",
   "I used words for comparing: while, compared with, twice as many as, the highest.",
   "I wrote at least 150 words."
  ],
  "fig": "<figure><figcaption>Average number of visitors to four places in one town (people a day)</figcaption><div class=\"leg\"><span><svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><rect x=\"1\" y=\"1\" width=\"14\" height=\"14\" rx=\"3\" fill=\"var(--s0)\"/></svg>Weekday</span><span><svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><rect x=\"1\" y=\"1\" width=\"14\" height=\"14\" rx=\"3\" fill=\"var(--s1)\"/></svg>Weekend</span></div><svg viewBox=\"0 0 380 270\" role=\"img\" aria-label=\"Bar chart. Average number of visitors to four places in one town (people a day)\"><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"244.0\" y2=\"244.0\"/><text x=\"36\" y=\"248.0\" text-anchor=\"end\">0</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"205.0\" y2=\"205.0\"/><text x=\"36\" y=\"209.0\" text-anchor=\"end\">100</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"166.0\" y2=\"166.0\"/><text x=\"36\" y=\"170.0\" text-anchor=\"end\">200</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"127.0\" y2=\"127.0\"/><text x=\"36\" y=\"131.0\" text-anchor=\"end\">300</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"88.0\" y2=\"88.0\"/><text x=\"36\" y=\"92.0\" text-anchor=\"end\">400</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"49.0\" y2=\"49.0\"/><text x=\"36\" y=\"53.0\" text-anchor=\"end\">500</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"10.0\" y2=\"10.0\"/><text x=\"36\" y=\"14.0\" text-anchor=\"end\">600</text><text x=\"82.8\" y=\"263\" text-anchor=\"middle\">Cinema</text><path d=\"M59.8 244.0v-74.0q0 -4 4 -4h14.0q4 0 4 4v74.0z\" fill=\"var(--s0)\"/><path d=\"M83.8 244.0v-230.0q0 -4 4 -4h14.0q4 0 4 4v230.0z\" fill=\"var(--s1)\"/><text x=\"164.2\" y=\"263\" text-anchor=\"middle\">Pool</text><path d=\"M141.2 244.0v-113.0q0 -4 4 -4h14.0q4 0 4 4v113.0z\" fill=\"var(--s0)\"/><path d=\"M165.2 244.0v-152.0q0 -4 4 -4h14.0q4 0 4 4v152.0z\" fill=\"var(--s1)\"/><text x=\"245.8\" y=\"263\" text-anchor=\"middle\">Library</text><path d=\"M222.8 244.0v-191.0q0 -4 4 -4h14.0q4 0 4 4v191.0z\" fill=\"var(--s0)\"/><path d=\"M246.8 244.0v-93.5q0 -4 4 -4h14.0q4 0 4 4v93.5z\" fill=\"var(--s1)\"/><text x=\"327.2\" y=\"263\" text-anchor=\"middle\">Sports centre</text><path d=\"M304.2 244.0v-152.0q0 -4 4 -4h14.0q4 0 4 4v152.0z\" fill=\"var(--s0)\"/><path d=\"M328.2 244.0v-152.0q0 -4 4 -4h14.0q4 0 4 4v152.0z\" fill=\"var(--s1)\"/></svg><details><summary>Show the exact numbers</summary><div class=\"wrap\"><table><tr><th></th><th>Weekday</th><th>Weekend</th></tr><tr><td>Cinema</td><td>200</td><td>600</td></tr><tr><td>Pool</td><td>300</td><td>400</td></tr><tr><td>Library</td><td>500</td><td>250</td></tr><tr><td>Sports centre</td><td>400</td><td>400</td></tr></table></div></details></figure>"
 },
 "writing-07-1": {
  "title": "Writing 7. Bar Chart, Pie Chart and Table. Task 2",
  "q": "The pie charts below show how water is used in two countries. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  "min": 150,
  "checks": [
   "I said what the chart or table shows in my own words.",
   "I have an overview with one or two main features and no exact numbers.",
   "I put the information into two groups, not one long list.",
   "I chose the important numbers and copied them correctly.",
   "I made at least two comparisons.",
   "I did not give my opinion or explain reasons.",
   "I used words for comparing: while, compared with, twice as many as, the highest.",
   "I wrote at least 150 words."
  ],
  "fig": "<figure><figcaption>How water is used in two countries (% of all water)</figcaption><div class=\"leg\"><span><svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><rect x=\"1\" y=\"1\" width=\"14\" height=\"14\" rx=\"3\" fill=\"var(--s0)\"/></svg>Farming</span><span><svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><rect x=\"1\" y=\"1\" width=\"14\" height=\"14\" rx=\"3\" fill=\"var(--s1)\"/></svg>Industry</span><span><svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><rect x=\"1\" y=\"1\" width=\"14\" height=\"14\" rx=\"3\" fill=\"var(--s2)\"/></svg>Homes</span></div><div class=\"pies\"><div>Country A<svg viewBox=\"0 0 220 220\" role=\"img\" aria-label=\"Pie chart, Country A: Farming 70%, Industry 20%, Homes 10%\"><path d=\"M110 110L110.0 6.0A104 104 0 1 1 11.1 142.1z\" fill=\"var(--s0)\" stroke=\"var(--bg)\" stroke-width=\"3\"/><path d=\"M110 110L11.1 142.1A104 104 0 0 1 48.9 25.9z\" fill=\"var(--s1)\" stroke=\"var(--bg)\" stroke-width=\"3\"/><path d=\"M110 110L48.9 25.9A104 104 0 0 1 110.0 6.0z\" fill=\"var(--s2)\" stroke=\"var(--bg)\" stroke-width=\"3\"/><text class=\"in-pie\" x=\"168.2\" y=\"159.3\" text-anchor=\"middle\">70%</text><text class=\"in-pie\" x=\"41.5\" y=\"94.8\" text-anchor=\"middle\">20%</text><text class=\"in-pie\" style=\"font-size:17px\" x=\"84.7\" y=\"39.0\" text-anchor=\"middle\">10%</text></svg></div><div>Country B<svg viewBox=\"0 0 220 220\" role=\"img\" aria-label=\"Pie chart, Country B: Farming 25%, Industry 55%, Homes 20%\"><path d=\"M110 110L110.0 6.0A104 104 0 0 1 214.0 110.0z\" fill=\"var(--s0)\" stroke=\"var(--bg)\" stroke-width=\"3\"/><path d=\"M110 110L214.0 110.0A104 104 0 1 1 11.1 77.9z\" fill=\"var(--s1)\" stroke=\"var(--bg)\" stroke-width=\"3\"/><path d=\"M110 110L11.1 77.9A104 104 0 0 1 110.0 6.0z\" fill=\"var(--s2)\" stroke=\"var(--bg)\" stroke-width=\"3\"/><text class=\"in-pie\" x=\"160.9\" y=\"66.1\" text-anchor=\"middle\">25%</text><text class=\"in-pie\" x=\"98.7\" y=\"188.1\" text-anchor=\"middle\">55%</text><text class=\"in-pie\" x=\"67.7\" y=\"58.8\" text-anchor=\"middle\">20%</text></svg></div></div></figure>"
 },
 "writing-07-2": {
  "title": "Writing 7. Bar Chart, Pie Chart and Table. Task 3",
  "q": "The table below gives information about language courses at one school. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  "min": 150,
  "checks": [
   "I said what the chart or table shows in my own words.",
   "I have an overview with one or two main features and no exact numbers.",
   "I put the information into two groups, not one long list.",
   "I chose the important numbers and copied them correctly.",
   "I made at least two comparisons.",
   "I did not give my opinion or explain reasons.",
   "I used words for comparing: while, compared with, twice as many as, the highest.",
   "I wrote at least 150 words."
  ],
  "fig": "<figure><figcaption>Language courses at one school</figcaption><div class=\"wrap\"><table><tr><th>Course</th><th>Students</th><th>Lessons a week</th><th>Price a month (dollars)</th></tr><tr><td>English</td><td>240</td><td>5</td><td>100</td></tr><tr><td>Spanish</td><td>80</td><td>3</td><td>80</td></tr><tr><td>Chinese</td><td>60</td><td>4</td><td>120</td></tr><tr><td>French</td><td>40</td><td>3</td><td>90</td></tr></table></div></figure>"
 },
 "writing-10-0": {
  "title": "Writing 10. Discussion Essay. Task 1",
  "q": "Some people think that young people should choose a job with a high salary. Others believe that it is more important to choose a job that they enjoy. Discuss both views and give your own opinion.",
  "min": 250,
  "checks": [
   "The introduction shows both views in my own words and my opinion.",
   "Each view has its own paragraph with a reason and an example.",
   "The two paragraphs have a similar length.",
   "The reader can see whose opinion it is: Some people think, Others believe, In my opinion.",
   "My opinion in the conclusion is the same as in the introduction.",
   "I checked verbs after <em>people</em> and <em>others</em>: they think, they prefer.",
   "I have at least three complex sentences.",
   "I wrote at least 250 words."
  ]
 },
 "writing-10-1": {
  "title": "Writing 10. Discussion Essay. Task 2",
  "q": "Some people like to spend their holidays in their own country. Others prefer to go abroad. Discuss both views and give your own opinion.",
  "min": 250,
  "checks": [
   "The introduction shows both views in my own words and my opinion.",
   "Each view has its own paragraph with a reason and an example.",
   "The two paragraphs have a similar length.",
   "The reader can see whose opinion it is: Some people think, Others believe, In my opinion.",
   "My opinion in the conclusion is the same as in the introduction.",
   "I checked verbs after <em>people</em> and <em>others</em>: they think, they prefer.",
   "I have at least three complex sentences.",
   "I wrote at least 250 words."
  ]
 },
 "writing-12-0": {
  "title": "Writing 12. Common Mistakes and Full Test. Task 1",
  "q": "The bar chart below shows how people in one country listened to music in 2005 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  "min": 150,
  "checks": [
   "I said what the chart shows in my own words.",
   "I have an overview without exact numbers.",
   "I made two groups and compared the figures.",
   "I copied the numbers correctly.",
   "I used the past simple, because both years are in the past.",
   "I wrote at least 150 words.",
   "I read the text again and looked only at the verbs.",
   "I read it again and looked at the small words: a, the, in, by, to."
  ],
  "fig": "<figure><figcaption>How people in one country listened to music (% of people)</figcaption><div class=\"leg\"><span><svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><rect x=\"1\" y=\"1\" width=\"14\" height=\"14\" rx=\"3\" fill=\"var(--s0)\"/></svg>2005</span><span><svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><rect x=\"1\" y=\"1\" width=\"14\" height=\"14\" rx=\"3\" fill=\"var(--s1)\"/></svg>2020</span></div><svg viewBox=\"0 0 380 270\" role=\"img\" aria-label=\"Bar chart. How people in one country listened to music (% of people)\"><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"244.0\" y2=\"244.0\"/><text x=\"36\" y=\"248.0\" text-anchor=\"end\">0%</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"197.2\" y2=\"197.2\"/><text x=\"36\" y=\"201.2\" text-anchor=\"end\">20%</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"150.4\" y2=\"150.4\"/><text x=\"36\" y=\"154.4\" text-anchor=\"end\">40%</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"103.6\" y2=\"103.6\"/><text x=\"36\" y=\"107.6\" text-anchor=\"end\">60%</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"56.8\" y2=\"56.8\"/><text x=\"36\" y=\"60.8\" text-anchor=\"end\">80%</text><line class=\"grid\" x1=\"42\" x2=\"368\" y1=\"10.0\" y2=\"10.0\"/><text x=\"36\" y=\"14.0\" text-anchor=\"end\">100%</text><text x=\"82.8\" y=\"263\" text-anchor=\"middle\">Radio</text><path d=\"M59.8 244.0v-159.8q0 -4 4 -4h14.0q4 0 4 4v159.8z\" fill=\"var(--s0)\"/><path d=\"M83.8 244.0v-101.3q0 -4 4 -4h14.0q4 0 4 4v101.3z\" fill=\"var(--s1)\"/><text x=\"164.2\" y=\"263\" text-anchor=\"middle\">CDs</text><path d=\"M141.2 244.0v-136.4q0 -4 4 -4h14.0q4 0 4 4v136.4z\" fill=\"var(--s0)\"/><path d=\"M165.2 244.0v-19.4q0 -4 4 -4h14.0q4 0 4 4v19.4z\" fill=\"var(--s1)\"/><text x=\"245.8\" y=\"263\" text-anchor=\"middle\">Internet</text><path d=\"M222.8 244.0v-31.1q0 -4 4 -4h14.0q4 0 4 4v31.1z\" fill=\"var(--s0)\"/><path d=\"M246.8 244.0v-183.2q0 -4 4 -4h14.0q4 0 4 4v183.2z\" fill=\"var(--s1)\"/><text x=\"327.2\" y=\"263\" text-anchor=\"middle\">Concerts</text><path d=\"M304.2 244.0v-42.8q0 -4 4 -4h14.0q4 0 4 4v42.8z\" fill=\"var(--s0)\"/><path d=\"M328.2 244.0v-54.5q0 -4 4 -4h14.0q4 0 4 4v54.5z\" fill=\"var(--s1)\"/></svg><details><summary>Show the exact numbers</summary><div class=\"wrap\"><table><tr><th></th><th>2005</th><th>2020</th></tr><tr><td>Radio</td><td>70%</td><td>45%</td></tr><tr><td>CDs</td><td>60%</td><td>10%</td></tr><tr><td>Internet</td><td>15%</td><td>80%</td></tr><tr><td>Concerts</td><td>20%</td><td>25%</td></tr></table></div></details></figure>"
 },
 "writing-12-1": {
  "title": "Writing 12. Common Mistakes and Full Test. Task 2",
  "q": "Some people think that all young people should do unpaid work in their free time to help others. Do you agree or disagree?",
  "min": 250,
  "checks": [
   "I know what type of essay this is, and I answered the question.",
   "My opinion is the same in the introduction and in the conclusion.",
   "Each main paragraph has one idea, an explanation and an example.",
   "Every sentence helps to answer the question.",
   "I wrote at least 250 words.",
   "I read the text again and looked only at the verbs.",
   "I read it again and looked at the small words: a, the, in, on, at."
  ]
 }
};
/* конец TASKS */

// Задания и критерии уроков Writing. Новый урок = новая запись здесь и ссылка ?lesson=ключ.
const COMMON = {
  order: ['Порядок и связки', 'нет абзацев', 'абзацы есть, связок мало', 'два абзаца, связки к месту'],
  words: ['Слова', 'повторы, много ошибок', '2–3 слова урока', '4 и больше слов урока'],
};
export const LESSONS = {
  '1b': {
    title: 'Lesson 1B. Advantages and Disadvantages Essay',
    task: 'Nowadays, many people buy things online instead of going to shops. What are the advantages and disadvantages of this?',
    todo: 'Напишите вступление и абзац о плюсах.', min: 100, max: 120,
    check: ['В тексте 100–120 слов и два абзаца', 'Есть два плюса, у каждого причина или пример', 'В каждом предложении есть подлежащее и глагол', 'После he, she, it глагол с -s', 'Есть For example и As a result', 'Предложения не списаны с образца'],
    rubric: [['Ответ на задание', 'не по теме', 'один плюс', 'два плюса с причиной или примером'], COMMON.order, COMMON.words, ['Грамматика', 'смысл непонятен', 'ошибки есть, смысл ясен', 'порядок слов и -s почти без ошибок']],
  },
  '3': {
    title: 'Lesson 3. Problem and Solution Essay',
    task: 'In many cities, people throw away too much rubbish. What are the causes of this problem? What can be done to solve it?',
    todo: 'Напишите вступление и один абзац: причина и её решение.', min: 100, max: 120,
    check: ['В тексте 100–120 слов и два абзаца', 'Есть одна причина и решение именно для неё', 'Есть because или so, и они не стоят вместе', 'После because of нет глагола', 'В каждом предложении есть подлежащее и глагол', 'Предложения не списаны с образца'],
    rubric: [['Ответ на задание', 'не по теме', 'только причина или только решение', 'причина и решение, которое к ней подходит'], COMMON.order, COMMON.words, ['Грамматика', 'смысл непонятен', 'ошибки есть, смысл ясен', 'because, so, because of почти без ошибок']],
  },
  '5': {
    title: 'Lesson 5. Opinion Essay',
    task: 'Some people think that schools should ban mobile phones. Do you agree or disagree?',
    todo: 'Напишите вступление и один абзац с вашим доводом.', min: 100, max: 120,
    check: ['В тексте 100–120 слов и два абзаца', 'Моё мнение понятно уже во вступлении и не меняется', 'У довода есть объяснение и пример', 'После should, must, can глагол без to и без -s', 'Я пишу I agree, а не I am agree', 'Предложения не списаны с образца'],
    rubric: [['Ответ на задание', 'мнения нет', 'мнение есть, довод без объяснения', 'ясное мнение, довод с объяснением и примером'], COMMON.order, COMMON.words, ['Грамматика', 'смысл непонятен', 'ошибки есть, смысл ясен', 'should, must, can почти без ошибок']],
  },
};
// Типы пометок в тексте.
export const KINDS = { grammar: 'Грамматика', word: 'Слово', spelling: 'Написание', link: 'Связь', task: 'По заданию', good: 'Хорошо' };

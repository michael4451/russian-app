// The course. Blocks: ['p',html] ['ex',[[ru,en]..]] ['t',[head],[[row]..]] ['tip',html]
// Quiz: ['c',question,[right,wrong,..]] ['f','sentence with ___',answer,'en'] ['b','sentence','en'] ['l','text to hear and type']
// Stress marks in example sentences are added by the app; in tables and running text they are typed.
export const LESSONS = [
{id:'alphabet1',lv:'A1',t:'The alphabet, part 1',s:'Letters you know, and letters that trick you',b:[
['p','Russian uses the <b>Cyrillic</b> alphabet. It has 33 letters, and most have one sound, so you can read words aloud after a few days. Start with the letters that look <i>and</i> sound familiar.'],
['t',['Letter','Sound','Letter','Sound'],[['А а','a in “father”','О о','o in “more”'],['К к','k','М м','m'],['Т т','t','','']]],
['p','These look like English letters but <b>sound different</b>. Learn them first, because they cause the most mistakes.'],
['t',['Letter','Sound','Example'],[['В в','<b>v</b>','вода́ (vadá), water'],['Н н','<b>n</b>','но (no), but'],['Р р','rolled <b>r</b>','рот (rot), mouth'],['С с','<b>s</b>','сок (sok), juice'],['У у','<b>oo</b>','у́тро (útra), morning'],['Х х','<b>kh</b>, as in “loch”','хорошо́ (kharashó), good'],['Е е','<b>ye</b>, as in “yes”','нет (nyet), no']]],
['ex',[['мама','mum (mama)'],['нет','no (nyet)'],['вот','here is (vot)'],['сестра','sister (sestra)'],['метро','metro (metro)']]],
['tip','The mark over a vowel shows the <b>stressed</b> syllable, the loud one. Russians don’t write it, but this app shows it to help you. Tap any word to hear it and to see it in Latin letters.']],
v:[['мама','mum'],['нет','no'],['вот','here is; here are'],['сестра','sister'],['метро','metro; underground'],['вода','water'],['утро','morning'],['рот','mouth'],['сок','juice'],['но','but']],
q:[['c','How does “в” sound?',['v','b','w','p']],['c','How does “н” sound?',['n','h','m','p']],['c','How does “р” sound?',['a rolled r','p','b','n']],['c','How do you say “нет”?',['nyet','het','net with a hard n','vet']],['c','“сестра” is…',['sister','mother','water','centre']],['l','мама'],['l','вода']]},

{id:'alphabet2',lv:'A1',t:'The alphabet, part 2',s:'The new shapes, ь, and how stress changes sounds',b:[
['t',['Letter','Sound','Letter','Sound'],[['Б б','b','П п','p'],['Г г','g in “go”','Д д','d'],['З з','z','Ж ж','s in “measure”'],['Л л','l','Ф ф','f'],['И и','ee','Й й','y in “boy”'],['Ы ы','between “i” and “oo”','Э э','e in “met”'],['Ё ё','yo, always stressed','Ю ю','yu'],['Я я','ya','Ц ц','ts'],['Ч ч','ch','Ш ш','sh'],['Щ щ','a long, soft sh','Ь ь','no sound: see below'],['Ъ ъ','no sound: a tiny pause','','']]],
['p','The <b>soft sign ь</b> has no sound of its own. It makes the consonant before it <b>soft</b>, as if you were about to say “y”: <i>мать</i> (mother).'],
['p','<b>Stress matters.</b> An <b>o</b> without stress sounds like “a”: <i>молоко́</i> is “malakó”, <i>хорошо́</i> is “kharashó”. An <b>е</b> or <b>я</b> without stress sounds close to “i”.'],
['p','At the end of a word, б, в, г, д, ж, з sound like p, f, k, t, sh, s: <i>год</i> (year) is “got”, <i>хлеб</i> (bread) is “khlyep”.'],
['ex',[['молоко','milk (malakó)'],['хлеб','bread (khlyep)'],['чай','tea (chai)'],['я','I (ya)'],['ещё','more; still (yishchó)'],['большой','big (balshóy)']]],
['tip','<b>ё</b> is normally printed as <b>е</b>, even in newspapers. This app puts the dots back when it knows the word.']],
v:[['молоко','milk'],['хлеб','bread'],['чай','tea'],['мать','mother'],['год','year'],['ещё','more; still'],['большой','big'],['хорошо','good; well'],['дом','house; home'],['язык','language; tongue']],
q:[['c','How does “ш” sound?',['sh','ch','ts','zh']],['c','What does the soft sign ь do?',['softens the consonant before it','adds a “b” sound','makes the word plural','shows the stress']],['c','How is “молоко” pronounced?',['malakó','molokó','mólako','malóko']],['c','“я” means…',['I','you','yes','he']],['c','How does “год” end?',['like t','like d','like k','it’s silent']],['l','хлеб'],['l','чай']]},

{id:'hello',lv:'A1',t:'Greetings and politeness',s:'Здравствуйте, привет, ты and вы',b:[
['p','<b>Здра́вствуйте</b> is the safe hello for anyone. The first в is silent: “zdrástvuytye”. With friends, say <b>приве́т</b>.'],
['ex',[['Здравствуйте! Как дела?','Hello! How are things?'],['Привет! Хорошо, спасибо.','Hi! Good, thanks.'],['Меня зовут Анна.','My name is Anna. (they call me Anna)'],['Очень приятно.','Pleased to meet you.'],['До свидания!','Goodbye!'],['Пока!','Bye!']]],
['p','Russian has two words for “you”. <b>ты</b> is for one friend, relative or child. <b>вы</b> is for people you don’t know well, and for any group.'],
['ex',[['Как тебя зовут?','What’s your name? (ты)'],['Как вас зовут?','What’s your name? (вы)']]],
['tip','<b>пожа́луйста</b> means both “please” and “you’re welcome”. It’s said “pazhálsta”: the middle disappears.']],
v:[['здравствуйте','hello'],['привет','hi'],['спасибо','thank you'],['пожалуйста','please; you’re welcome'],['до свидания','goodbye'],['пока','bye; while'],['да','yes'],['извините','excuse me; sorry'],['очень','very'],['доброе утро','good morning'],['добрый день','good afternoon']],
q:[['c','You enter a shop. What do you say?',['Здравствуйте!','Пока!','До свидания!','Привет, мама!']],['c','Which question is for your new boss?',['Как вас зовут?','Как тебя зовут?']],['c','“спасибо” means…',['thank you','please','hello','sorry']],['f','Меня ___ Анна.','зовут','My name is Anna.'],['b','Как вас зовут?','What’s your name? (formal)'],['l','спасибо'],['l','до свидания']]},

{id:'tobe',lv:'A1',t:'No “is”, no “the”',s:'Я студент. Это дом.',b:[
['p','Good news: Russian has <b>no words for “a” and “the”</b>, and in the present it <b>leaves out “am, is, are”</b>.'],
['ex',[['Я студент.','I am a student.'],['Это дом.','This is a house.'],['Она дома.','She is at home.'],['Кто это? Это мой брат.','Who is that? That’s my brother.'],['Москва – большой город.','Moscow is a big city.']]],
['t',['','Singular','','Plural'],[['I','я','we','мы'],['you (friend)','ты','you (formal, or a group)','вы'],['he / she / it','он / она́ / оно́','they','они́']]],
['p','For “not”, put <b>не</b> right before the word it negates. For “no”, say <b>нет</b>.'],
['ex',[['Я не студент.','I am not a student.'],['Нет, это не мой дом.','No, that’s not my house.']]],
['p','A question can have exactly the same words as a statement. Only your voice changes: it rises on the important word.'],
['ex',[['Ты дома?','Are you at home?'],['Это чай?','Is this tea?']]],
['tip','Between two nouns, Russian often writes a <b>dash</b> where English has “is”.']],
v:[['это','this is; it is'],['студент','student'],['брат','brother'],['дома','at home'],['город','city; town'],['кто','who'],['что','what; that'],['не','not'],['врач','doctor'],['учитель','teacher'],['здесь','here']],
q:[['c','“Я студент” means…',['I am a student','He is a student','I have a student']],['c','“This is not tea”:',['Это не чай.','Это нет чай.','Не это чай.']],['f','___ это? Это мой брат.','кто','Who is that? That’s my brother.'],['c','“они” means…',['they','he','we','she']],['b','Она здесь.','She is here.'],['l','это мой дом']]},

{id:'gender',lv:'A1',t:'Gender: он, она, оно',s:'The last letter tells you',b:[
['p','Nouns are <b>masculine, feminine</b> or <b>neuter</b>. You can almost always tell from the last letter.'],
['t',['Gender','Ends in','Examples'],[['masculine (он)','a consonant, -й','дом, го́род, чай'],['feminine (она́)','-а, -я','кни́га, вода́, семья́'],['neuter (оно́)','-о, -е','окно́, мо́ре'],['either','-ь: learn each one','день (m), ночь (f)']]],
['p','A few men end in -а and are still masculine: <i>па́па</i> (dad), <i>мужчи́на</i> (man). Words in <b>-мя</b> are neuter: <i>вре́мя</i> (time), <i>и́мя</i> (name).'],
['p','“My” and “your” match the noun:'],
['t',['','Masculine','Feminine','Neuter','Plural'],[['my','мой','моя́','моё','мои́'],['your (ты)','твой','твоя́','твоё','твои́'],['our','наш','на́ша','на́ше','на́ши'],['your (вы)','ваш','ва́ша','ва́ше','ва́ши']]],
['p','<b>его́</b> (his), <b>её</b> (her) and <b>их</b> (their) never change. In его the г sounds like v: “yivó”.'],
['ex',[['Это моя книга.','This is my book.'],['Где моё окно?','Where is my window?'],['Его сестра здесь.','His sister is here.'],['Это твой чай?','Is this your tea?']]],
['tip','“It” follows the gender too: a book is <b>она́</b>, a house is <b>он</b>.']],
v:[['книга','book'],['окно','window'],['море','sea'],['день','day'],['ночь','night'],['папа','dad'],['время','time'],['имя','(first) name'],['мой','my'],['семья','family'],['где','where']],
q:[['c','What gender is “книга”?',['feminine','masculine','neuter']],['c','What gender is “окно”?',['neuter','masculine','feminine']],['f','Это ___ сестра. (my)','моя','This is my sister.'],['f','Это ___ дом. (your, to a friend)','твой','This is your house.'],['c','Which is right?',['моё время','моя время','мой время']],['b','Это моя книга.','This is my book.'],['l','где моя книга']]},

{id:'present',lv:'A1',t:'Present tense',s:'я читаю, ты читаешь; я говорю',b:[
['p','Verbs change with the person. There are two patterns. Most verbs in <b>-ать</b> and <b>-ять</b> follow the first, most in <b>-ить</b> the second.'],
['t',['Person','чита́ть (read)','говори́ть (speak)'],[['я','чита́<b>ю</b>','говор<b>ю́</b>'],['ты','чита́<b>ешь</b>','говор<b>и́шь</b>'],['он / она́','чита́<b>ет</b>','говор<b>и́т</b>'],['мы','чита́<b>ем</b>','говор<b>и́м</b>'],['вы','чита́<b>ете</b>','говор<b>и́те</b>'],['они́','чита́<b>ют</b>','говор<b>я́т</b>']]],
['ex',[['Я читаю книгу.','I’m reading a book.'],['Вы говорите по-русски?','Do you speak Russian?'],['Мы работаем дома.','We work at home.'],['Они не понимают.','They don’t understand.'],['Что ты делаешь?','What are you doing?']]],
['p','Some common verbs change their stem. Learn the <b>я</b> and <b>ты</b> forms and the rest follows: <i>жить → живу́, живёшь</i> (live), <i>писа́ть → пишу́, пи́шешь</i> (write), <i>люби́ть → люблю́, лю́бишь</i> (love), <i>ждать → жду, ждёшь</i> (wait).'],
['ex',[['Я живу в городе.','I live in the city.'],['Она пишет письмо.','She is writing a letter.'],['Я люблю чай.','I love tea.']]],
['tip','There’s only one present: <i>я чита́ю</i> means “I read” and “I’m reading”.']],
v:[['читать','to read'],['говорить','to speak; to say'],['работать','to work'],['понимать','to understand'],['делать','to do; to make'],['жить','to live'],['писать','to write'],['любить','to love; to like'],['знать','to know'],['письмо','letter'],['по-русски','in Russian']],
q:[['f','Я ___ книгу. (читать)','читаю','I’m reading a book.'],['f','Вы ___ по-русски? (говорить)','говорите','Do you speak Russian?'],['f','Они не ___. (понимать)','понимают','They don’t understand.'],['c','“она пишет” comes from…',['писать','пить','петь']],['b','Я живу в городе.','I live in the city.'],['c','“мы” goes with…',['работаем','работаю','работают','работаете']],['l','что ты делаешь']]},

{id:'accusative',lv:'A1',t:'Cases, and the accusative',s:'Я читаю книгу',b:[
['p','In Russian, the <b>ending</b> of a noun shows its job in the sentence. These endings are called <b>cases</b>, and there are six. The dictionary form is the <b>nominative</b>: the subject.'],
['p','The <b>accusative</b> marks the direct object, the thing the action is done to. Only two groups change:'],
['t',['Group','Nominative','Accusative'],[['feminine -а / -я','кни́га, семья́','кни́г<b>у</b>, семь<b>ю́</b>'],['male people and animals','брат, врач','бра́т<b>а</b>, врач<b>а́</b>'],['everything else','чай, окно́, ночь','no change']]],
['ex',[['Я пью воду.','I’m drinking water.'],['Она любит музыку.','She loves music.'],['Мы видим город.','We see the city.'],['Я знаю твоего брата.','I know your brother.']]],
['p','Because the ending shows the object, the word order is free: <i>Кни́гу чита́ет А́нна</i> is still “Anna is reading the book”.'],
['p','Object pronouns: <b>меня́</b> (me), <b>тебя́</b> (you), <b>его́</b> (him, it), <b>её</b> (her), <b>нас</b> (us), <b>вас</b> (you), <b>их</b> (them).'],
['ex',[['Я тебя люблю.','I love you.'],['Ты меня понимаешь?','Do you understand me?']]],
['tip','Don’t try to learn all six cases at once. Tap a word and the app tells you its case and <i>why</i>.']],
v:[['пить','to drink'],['видеть','to see'],['музыка','music'],['слушать','to listen to'],['газета','newspaper'],['рыба','fish'],['мясо','meat'],['кофе','coffee'],['друг','friend'],['женщина','woman'],['мужчина','man']],
q:[['f','Я пью ___. (вода)','воду','I’m drinking water.'],['f','Она любит ___. (музыка)','музыку','She loves music.'],['c','“I know your brother”:',['Я знаю твоего брата.','Я знаю твой брат.','Я знаю твою брата.']],['c','Which word stays the same in the accusative?',['чай','газета','брат','вода']],['b','Я тебя люблю.','I love you.'],['l','я читаю газету']]},

{id:'numbers',lv:'A1',t:'Numbers, days and time',s:'0–100, telling the time',b:[
['t',['','','',''],[['1 оди́н','2 два','3 три','4 четы́ре'],['5 пять','6 шесть','7 семь','8 во́семь'],['9 де́вять','10 де́сять','11 оди́ннадцать','12 двена́дцать'],['13 трина́дцать','15 пятна́дцать','20 два́дцать','21 два́дцать оди́н'],['30 три́дцать','40 со́рок','50 пятьдеся́т','60 шестьдеся́т'],['70 се́мьдесят','80 во́семьдесят','90 девяно́сто','100 сто']]],
['p','After a number, the noun changes:'],
['t',['Number','Form','hour','year'],[['1, 21, 31…','dictionary form','час','год'],['2, 3, 4, 22…','genitive singular','часа́','го́да'],['5–20, 25…','genitive plural','часо́в','лет']]],
['ex',[['Мне двадцать лет.','I am twenty. (to me twenty years)'],['Сейчас три часа.','It’s three o’clock now.'],['Фильм в семь часов.','The film is at seven.'],['Сегодня понедельник.','Today is Monday.'],['Я работаю в субботу.','I’m working on Saturday.']]],
['p','Days: <b>понеде́льник, вто́рник, среда́, четве́рг, пя́тница, суббо́та, воскресе́нье</b>. They have no capital letter. “On” a day is <b>в</b> + accusative.'],
['tip','<b>год</b> has a surprise plural: <i>оди́н год, два го́да, пять <b>лет</b></i>.']],
v:[['один','one'],['два','two'],['три','three'],['пять','five'],['десять','ten'],['сто','hundred'],['час','hour; o’clock'],['минута','minute'],['неделя','week'],['месяц','month'],['сегодня','today'],['завтра','tomorrow'],['вчера','yesterday'],['сейчас','now']],
q:[['c','“пятьдесят” is…',['50','15','5','60']],['c','“five years”:',['пять лет','пять года','пять год']],['f','Сейчас три ___. (час)','часа','It’s three o’clock now.'],['f','Мне двадцать ___.','лет','I am twenty.'],['b','Сегодня понедельник.','Today is Monday.'],['c','“завтра” means…',['tomorrow','yesterday','today','now']],['l','сейчас семь часов']]},

{id:'where',lv:'A1',t:'Where? The prepositional case',s:'в Москве, на столе, о книге',b:[
['p','To say <b>where</b> something is, use <b>в</b> (in) or <b>на</b> (on, at) with the <b>prepositional</b> case. The ending is nearly always <b>-е</b>.'],
['t',['Nominative','Prepositional'],[['Москва́','в Москв<b>е́</b>'],['го́род','в го́род<b>е</b>'],['стол','на стол<b>е́</b>'],['мо́ре','на мо́р<b>е</b>'],['Росси́я (-ия)','в Росси́<b>и</b>'],['ночь (feminine -ь)','о но́ч<b>и</b>']]],
['ex',[['Я живу в Москве.','I live in Moscow.'],['Книга на столе.','The book is on the table.'],['Мы были в театре.','We were at the theatre.'],['Он работает в больнице.','He works in a hospital.'],['Она говорит о работе.','She’s talking about work.']]],
['p','This case is only ever used after a preposition: <b>в, на</b> and <b>о</b> (about).'],
['p','A few short masculine words take a stressed <b>-у́</b> instead: <i>в лесу́</i> (in the forest), <i>в саду́</i> (in the garden), <i>на берегу́</i> (on the shore).'],
['tip','Events and open places use <b>на</b>: <i>на рабо́те, на у́лице, на уро́ке, на конце́рте, на вокза́ле</i>.']],
v:[['в','in; to'],['на','on; at'],['о','about'],['стол','table'],['работа','work; job'],['больница','hospital'],['театр','theatre'],['улица','street'],['школа','school'],['страна','country'],['магазин','shop'],['лес','forest']],
q:[['f','Я живу в ___. (Москва)','Москве','I live in Moscow.'],['f','Книга на ___. (стол)','столе','The book is on the table.'],['c','“in Russia”:',['в России','в Россие','в Россию','на России']],['c','“at work”:',['на работе','в работе','на работу']],['b','Он работает в больнице.','He works in a hospital.'],['l','мы живём в городе']]},

{id:'have',lv:'A1',t:'У меня есть: to have',s:'and нет + genitive',b:[
['p','Russian doesn’t say “I have”. It says “<b>at me there is</b>”: <b>у меня́ есть</b>. The thing you have is the subject.'],
['t',['','','',''],[['у меня́','I','у нас','we'],['у тебя́','you','у вас','you'],['у него́ / у неё','he / she','у них','they']]],
['ex',[['У меня есть брат.','I have a brother.'],['У вас есть вопрос?','Do you have a question?'],['У неё есть машина.','She has a car.']]],
['p','What you <b>don’t</b> have goes in the <b>genitive</b>, after <b>нет</b>.'],
['t',['Ending','Genitive','Example'],[['masculine, neuter','-а / -я','брат → нет бра́т<b>а</b>'],['feminine','-ы / -и','маши́на → нет маши́н<b>ы</b>'],['time','(irregular)','вре́мя → нет вре́мен<b>и</b>']]],
['ex',[['У меня нет времени.','I have no time.'],['Здесь нет воды.','There’s no water here.'],['У него нет сестры.','He has no sister.']]],
['p','The genitive also means “<b>of</b>”: <i>центр го́рода</i> (the centre of the city), <i>маши́на бра́та</i> (my brother’s car).'],
['tip','Leave out <b>есть</b> when the point isn’t whether you have it: <i>У неё голубы́е глаза́</i>, she has blue eyes.']],
v:[['есть','there is; to eat'],['машина','car'],['вопрос','question'],['деньги','money'],['ребёнок','child'],['дети','children'],['собака','dog'],['кошка','cat'],['центр','centre'],['билет','ticket'],['жена','wife'],['муж','husband']],
q:[['f','У ___ есть брат. (I)','меня','I have a brother.'],['f','У меня нет ___. (время)','времени','I have no time.'],['c','“There’s no water here”:',['Здесь нет воды.','Здесь не вода.','Здесь нет вода.']],['c','“центр города” means…',['the centre of the city','a central city','to the city centre']],['b','У неё есть машина.','She has a car.'],['l','у вас есть вопрос']]},

{id:'adjectives',lv:'A1',t:'Adjectives',s:'новый дом, новая книга, новое окно',b:[
['p','An adjective matches its noun in gender, number and case. In the dictionary form:'],
['t',['','Ending','new','good','big'],[['masculine','-ый / -ий / -о́й','но́вый','хоро́ший','большо́й'],['feminine','-ая','но́вая','хоро́шая','больша́я'],['neuter','-ое / -ее','но́вое','хоро́шее','большо́е'],['plural','-ые / -ие','но́вые','хоро́шие','больши́е']]],
['ex',[['Это новый дом.','This is a new house.'],['У нас большая семья.','We have a big family.'],['Какая красивая девушка!','What a beautiful girl!'],['Хорошие книги стоят дорого.','Good books cost a lot.']]],
['p','<b>Plural of nouns:</b> -ы or -и (<i>маши́ны, кни́ги</i>), neuter -а or -я (<i>о́кна, моря́</i>). Some are irregular: <i>лю́ди</i> (people), <i>де́ти</i> (children), <i>друзья́</i> (friends), <i>города́</i> (cities).'],
['p','<b>э́тот, э́та, э́то, э́ти</b> mean “this, these”. Before a noun it matches: <i>э́та кни́га</i> = this book. Alone, <b>это</b> never changes: <i>Это кни́га</i> = this is a book.'],
['ex',[['Этот фильм очень интересный.','This film is very interesting.'],['Эти люди живут здесь.','These people live here.']]],
['tip','After г, к, х, ж, ч, ш, щ you can never write ы, only <b>и</b>: <i>кни́ги, ма́ленький</i>.']],
v:[['новый','new'],['старый','old'],['хороший','good'],['плохой','bad'],['маленький','small'],['красивый','beautiful'],['интересный','interesting'],['люди','people'],['какой','what; which'],['этот','this'],['фильм','film'],['дорого','expensive; expensively']],
q:[['f','Это ___ книга. (новый)','новая','This is a new book.'],['f','У нас ___ семья. (большой)','большая','We have a big family.'],['c','Plural of “книга”?',['книги','книгы','книга','книгов']],['c','“this book”:',['эта книга','это книга','этот книга']],['b','Этот фильм очень интересный.','This film is very interesting.'],['l','хорошие люди']]},

{id:'past',lv:'A1',t:'The past tense',s:'он был, она была, они были',b:[
['p','The past is the easiest tense in Russian. Take <b>-ть</b> off and add <b>-л</b>. It agrees with the subject’s <b>gender and number</b>, not the person.'],
['t',['','чита́ть','быть (to be)'],[['he, or a man speaking','чита́<b>л</b>','был'],['she, or a woman speaking','чита́<b>ла</b>','была́'],['it','чита́<b>ло</b>','бы́ло'],['plural, and вы','чита́<b>ли</b>','бы́ли']]],
['ex',[['Вчера я была дома.','Yesterday I was at home. (a woman speaking)'],['Он работал в банке.','He worked at a bank.'],['Мы жили в Париже.','We lived in Paris.'],['Что вы делали вчера?','What were you doing yesterday?'],['Было холодно.','It was cold.']]],
['p','A few verbs are irregular: <i>идти́ → шёл, шла, шли</i> (go), <i>мочь → мог, могла́, могли́</i> (can), <i>есть → ел, е́ла, е́ли</i> (eat).'],
['p','“Had” is <b>был, была́, бы́ло, бы́ли</b>, matching the thing: <i>У меня́ была́ соба́ка</i>, I had a dog.'],
['ex',[['У меня была собака.','I had a dog.'],['Она не могла спать.','She couldn’t sleep.']]],
['tip','“Is” is missing in the present, but it comes back in the past: <i>Он до́ма</i> → <i>Он <b>был</b> до́ма</i>.']],
v:[['быть','to be'],['спать','to sleep'],['мочь','to be able to; can'],['идти','to go (on foot)'],['думать','to think'],['смотреть','to watch; to look'],['холодно','cold (it is cold)'],['тепло','warm (it is warm)'],['раньше','before; earlier'],['вечер','evening'],['всегда','always']],
q:[['f','Вчера она ___ дома. (быть)','была','Yesterday she was at home.'],['f','Мы ___ в Париже. (жить)','жили','We lived in Paris.'],['c','A woman says “I read”:',['Я читала.','Я читал.','Я читали.']],['c','“он шёл” comes from…',['идти','шить','быть']],['b','Что вы делали вчера?','What were you doing yesterday?'],['l','было очень холодно']]},

{id:'aspect',lv:'A2',t:'Two verbs for one: aspect',s:'читать / прочитать',b:[
['p','Almost every Russian verb comes as a <b>pair</b>. The <b>imperfective</b> describes a process, a habit or something repeated. The <b>perfective</b> describes one complete action with a result.'],
['t',['Imperfective','Perfective','Meaning'],[['чита́ть','прочита́ть','read'],['писа́ть','написа́ть','write'],['де́лать','сде́лать','do'],['покупа́ть','купи́ть','buy'],['говори́ть','сказа́ть','say, tell'],['брать','взять','take'],['дава́ть','дать','give'],['забыва́ть','забы́ть','forget']]],
['ex',[['Я читал книгу весь вечер.','I was reading a book all evening. (process)'],['Я прочитал книгу.','I finished the book. (result)'],['Она часто покупала цветы.','She often bought flowers. (habit)'],['Она купила цветы.','She bought flowers. (once, done)'],['Он ничего не сказал.','He said nothing.']]],
['p','<b>Clue words.</b> With <i>всегда́, ча́сто, ка́ждый день, до́лго</i>, use the imperfective. With <i>вдруг, уже́, наконе́ц, оди́н раз</i>, usually the perfective.'],
['tip','Learn verbs in pairs. When you tap a verb, the app shows its aspect and its partner.']],
v:[['прочитать','to read (to the end)'],['написать','to write (finish writing)'],['сделать','to do (finish doing)'],['покупать','to buy (often)'],['купить','to buy (once)'],['сказать','to say; to tell'],['взять','to take'],['дать','to give'],['забыть','to forget'],['часто','often'],['уже','already'],['цветы','flowers']],
q:[['c','“I finished the book”:',['Я прочитал книгу.','Я читал книгу.']],['c','“She often bought flowers”:',['Она часто покупала цветы.','Она часто купила цветы.']],['c','Perfective partner of “говорить”?',['сказать','поговорка','говорю']],['f','Он ничего не ___.','сказал','He said nothing.'],['c','“каждый день” (every day) goes with…',['the imperfective','the perfective']],['b','Я уже купил билет.','I have already bought a ticket.'],['l','она написала письмо']]},

{id:'future',lv:'A2',t:'The future',s:'буду читать, прочитаю',b:[
['p','The future also depends on aspect.'],
['p','<b>Imperfective:</b> <b>быть</b> in the future + infinitive: “I’ll be reading”, “I’ll read (often)”.'],
['t',['я','ты','он / она́','мы','вы','они́'],[['бу́ду','бу́дешь','бу́дет','бу́дем','бу́дете','бу́дут']]],
['p','<b>Perfective:</b> the normal endings already mean the future: <i>я прочита́ю</i> = I’ll read it (and finish). Perfective verbs have <b>no present</b>.'],
['ex',[['Завтра я буду работать.','Tomorrow I’ll be working.'],['Я прочитаю книгу завтра.','I’ll read (finish) the book tomorrow.'],['Мы купим новую машину.','We’ll buy a new car.'],['Он скоро придёт.','He’ll come soon.'],['Завтра будет холодно.','It will be cold tomorrow.']]],
['tip','Never put <b>бу́ду</b> with a perfective verb: “бу́ду прочита́ть” doesn’t exist.']],
v:[['скоро','soon'],['потом','then; later'],['прийти','to come; to arrive'],['помочь','to help'],['позвонить','to phone'],['начать','to begin'],['увидеть','to see (catch sight of)'],['погода','weather'],['зима','winter'],['лето','summer'],['жизнь','life']],
q:[['f','Завтра я ___ работать.','буду','Tomorrow I’ll be working.'],['f','Завтра ___ холодно.','будет','It will be cold tomorrow.'],['c','“я прочитаю” means…',['I will read','I am reading','I was reading']],['c','Which one does not exist?',['буду прочитать','буду читать','прочитаю']],['b','Он скоро придёт.','He will come soon.'],['l','я позвоню завтра']]},

{id:'motion',lv:'A2',t:'Going places',s:'идти, ехать, ходить, ездить',b:[
['p','Russian asks two questions about going. <b>On foot or by vehicle?</b> And <b>one trip in progress, or back and forth?</b>'],
['t',['','One direction, now','Habit, or there and back'],[['on foot','идти́: иду́, идёшь','ходи́ть: хожу́, хо́дишь'],['by vehicle','е́хать: е́ду, е́дешь','е́здить: е́зжу, е́здишь']]],
['ex',[['Я иду в магазин.','I’m on my way to the shop.'],['Мы едем в Москву.','We’re going to Moscow. (by train, car…)'],['Каждый день я хожу в школу.','I go to school every day.'],['Летом мы ездили на море.','In summer we went to the seaside. (and came back)']]],
['p','“To” a place is <b>в</b> or <b>на</b> + <b>accusative</b>. Compare: <i>Я в шко́л<b>е</b></i> (I’m at school) and <i>Я иду́ в шко́л<b>у</b></i> (I’m going to school). “To” a person is <b>к</b> + dative.'],
['p','<b>Prefixes</b> give direction and make new verbs: <b>при-</b> arrive, <b>у-</b> leave, <b>в-</b> in, <b>вы-</b> out, <b>по-</b> set off.'],
['ex',[['Поезд пришёл вовремя.','The train arrived on time.'],['Она уехала вчера.','She left yesterday.'],['Он вышел из дома.','He went out of the house.']]],
['tip','“Where to?” is <b>куда́</b>, not где: <i>Куда́ ты идёшь?</i>']],
v:[['ехать','to go (by vehicle)'],['ходить','to go (regularly, on foot)'],['ездить','to travel (regularly)'],['куда','where to'],['поезд','train'],['самолёт','plane'],['уехать','to leave (by vehicle)'],['выйти','to go out'],['вокзал','railway station'],['дорога','road; way'],['каждый','every']],
q:[['c','“We’re going to Moscow (by train)”:',['Мы едем в Москву.','Мы идём в Москву.','Мы едем в Москве.']],['f','Я иду в ___. (школа)','школу','I’m going to school.'],['f','___ ты идёшь?','куда','Where are you going?'],['c','“Она уехала” means…',['She left','She arrived','She went in']],['c','“I go to school every day”:',['Я хожу в школу каждый день.','Я иду в школу каждый день.','Я еду в школе каждый день.']],['b','Поезд пришёл вовремя.','The train arrived on time.'],['l','куда вы едете']]},

{id:'dative',lv:'A2',t:'The dative',s:'мне нравится, мне нужно, мне холодно',b:[
['p','The <b>dative</b> marks the person who receives something. Endings: masculine and neuter <b>-у / -ю</b>, feminine <b>-е</b> (or <b>-и</b>), plural <b>-ам / -ям</b>.'],
['t',['','','',''],[['мне','to me','нам','to us'],['тебе́','to you','вам','to you'],['ему́ / ей','to him / to her','им','to them']]],
['ex',[['Я дал брату книгу.','I gave my brother a book.'],['Она пишет маме.','She’s writing to her mum.'],['Помогите мне, пожалуйста.','Help me, please.']]],
['p','Russian uses the dative where English says “I feel”, “I like”, “I need”. The person isn’t the subject; it happens <i>to</i> them.'],
['ex',[['Мне нравится этот город.','I like this city. (it pleases me)'],['Мне холодно.','I’m cold.'],['Мне нужно идти.','I need to go.'],['Вам можно войти.','You may come in.'],['Здесь нельзя курить.','You can’t smoke here.']]],
['p','Two prepositions take it: <b>к</b> (towards, to a person) and <b>по</b> (along, around, by, according to).'],
['ex',[['Я иду к врачу.','I’m going to the doctor.'],['Мы гуляли по городу.','We walked around the city.']]],
['tip','In <i>Мне нра́вится го́род</i> the city is the subject. Several cities → <i>Мне нра́в<b>ятся</b> города́</i>.']],
v:[['нравиться','to please; to be liked'],['нужно','necessary; one needs to'],['можно','one may; it’s possible'],['нельзя','one must not'],['надо','one has to'],['помогать','to help'],['к','to; towards'],['по','along; around; by'],['подарок','present; gift'],['гулять','to walk; to stroll'],['курить','to smoke']],
q:[['f','___ нравится этот город. (I)','мне','I like this city.'],['f','Я дал ___ книгу. (брат)','брату','I gave my brother a book.'],['c','“I’m cold”:',['Мне холодно.','Я холодно.','Меня холодно.']],['c','“Здесь нельзя курить” means…',['You can’t smoke here','You can smoke here','Nobody smokes here']],['b','Мне нужно идти.','I need to go.'],['l','мне очень нравится']]},

{id:'instrumental',lv:'A2',t:'The instrumental',s:'с другом, поездом, стать врачом',b:[
['p','The <b>instrumental</b> answers “with what?” and “with whom?”. Endings: masculine and neuter <b>-ом / -ем</b>, feminine <b>-ой / -ей</b>, plural <b>-ами / -ями</b>.'],
['t',['Use','Example','English'],[['a tool: no preposition','писа́ть ру́чк<b>ой</b>','to write with a pen'],['company: с','с дру́г<b>ом</b>','with a friend'],['transport','е́хать по́езд<b>ом</b>','to go by train'],['what someone becomes or was','стать врач<b>о́м</b>','to become a doctor'],['time of day, seasons','у́тр<b>ом</b>, ле́т<b>ом</b>','in the morning, in summer']]],
['ex',[['Я пью чай с молоком.','I drink tea with milk.'],['Она хочет стать врачом.','She wants to become a doctor.'],['Утром я работаю.','In the morning I work.'],['Он занимается музыкой.','He does music.'],['Перед домом стоит машина.','There’s a car in front of the house.']]],
['p','Position words take it too: <b>над</b> (above), <b>под</b> (under), <b>пе́ред</b> (in front of), <b>за</b> (behind), <b>ме́жду</b> (between), <b>ря́дом с</b> (next to).'],
['p','Pronouns: <b>со мной, с тобо́й, с ним, с ней, с на́ми, с ва́ми, с ни́ми</b>.'],
['tip','<b>мы с бра́том</b> literally says “we with brother”, but it means “my brother and I”.']],
v:[['с','with; from'],['стать','to become'],['хотеть','to want'],['утром','in the morning'],['вечером','in the evening'],['летом','in summer'],['рядом','nearby; next to'],['между','between'],['перед','in front of; before'],['заниматься','to be busy with; to study'],['вместе','together'],['рука','hand; arm']],
q:[['f','Я пью чай с ___. (молоко)','молоком','I drink tea with milk.'],['f','Она хочет стать ___. (врач)','врачом','She wants to become a doctor.'],['c','“мы с братом” means…',['my brother and I','we have a brother','us and our brothers']],['c','“in summer”:',['летом','в лето','лету']],['b','Он работает вместе со мной.','He works together with me.'],['l','утром я пью кофе']]},

{id:'genplural',lv:'A2',t:'Genitive plural and quantities',s:'много людей, пять книг, нет денег',b:[
['p','After <b>мно́го</b> (many), <b>ма́ло</b> (few), <b>ско́лько</b> (how many), <b>не́сколько</b> (several) and numbers from 5, you need the <b>genitive plural</b>. It’s the trickiest ending, and very common.'],
['t',['Noun','Ending','Example'],[['masculine, consonant','-ов / -ев','го́род → городо́в, ме́сяц → ме́сяцев'],['masculine or feminine -ь','-ей','день → дней, ночь → ноче́й'],['feminine -а, neuter -о','no ending','кни́га → книг, сло́во → слов'],['two consonants left','extra о or е','де́вушка → де́вушек, окно́ → о́кон'],['irregular','','лю́ди → люде́й, де́ти → дете́й, друзья́ → друзе́й']]],
['ex',[['В городе много людей.','There are many people in the city.'],['Сколько это стоит?','How much does this cost?'],['Сколько у тебя книг?','How many books do you have?'],['У меня мало денег.','I have little money.'],['Он купил пять билетов.','He bought five tickets.']]],
['p','<b>из</b> (from, out of), <b>от</b> (from a person), <b>до</b> (until, up to), <b>без</b> (without), <b>для</b> (for), <b>по́сле</b> (after) and <b>о́коло</b> (near, about) always take the genitive.'],
['ex',[['Это подарок для друзей.','This is a present for friends.'],['После работы мы гуляли.','After work we went for a walk.'],['Я из Лондона.','I’m from London.']]],
['tip','Newspapers love <b>из</b> and <b>от</b>. Whatever follows them is genitive, so you can work the case out from the preposition.']],
v:[['много','much; many; a lot'],['мало','little; few'],['сколько','how much; how many'],['несколько','several'],['стоить','to cost'],['слово','word'],['из','from; out of'],['от','from (a person)'],['без','without'],['для','for'],['после','after'],['девушка','girl; young woman']],
q:[['f','В городе много ___. (люди)','людей','There are many people in the city.'],['f','Он купил пять ___. (билет)','билетов','He bought five tickets.'],['c','“many books”:',['много книг','много книги','много книгов']],['c','“без” means…',['without','for','after','from']],['b','Сколько это стоит?','How much does this cost?'],['l','у меня мало денег']]},

{id:'compare',lv:'A2',t:'Comparing, and short adjectives',s:'больше, лучше, самый; он готов',b:[
['p','“More …” is usually <b>-ее</b>: <i>интере́снее</i> (more interesting), <i>быстре́е</i> (faster). The most common ones are irregular. “Than” is <b>чем</b>, with a comma, or just the <b>genitive</b>.'],
['t',['Word','Comparative','Word','Comparative'],[['большо́й','бо́льше (bigger, more)','ма́ленький','ме́ньше (smaller, less)'],['хорошо́','лу́чше (better)','пло́хо','ху́же (worse)'],['до́рого','доро́же (more expensive)','дёшево','деше́вле (cheaper)'],['ста́рый','ста́рше (older)','молодо́й','моло́же (younger)']]],
['ex',[['Москва больше, чем Казань.','Moscow is bigger than Kazan.'],['Она старше брата.','She’s older than her brother.'],['Стало теплее.','It’s got warmer.'],['Это самый красивый город в России.','This is the most beautiful city in Russia.']]],
['p','“The most …” is <b>са́мый</b> + adjective. Newspapers also use <b>бо́лее</b> (more) and <b>наибо́лее</b> (most) before an adjective.'],
['p','<b>Short adjectives</b> come after “is” and describe a state: <i>гото́в, гото́ва, гото́вы</i> (ready), <i>рад</i> (glad), <i>за́нят</i> (busy), <i>до́лжен</i> (has to), <i>бо́лен</i> (ill), <i>прав</i> (right).'],
['ex',[['Я готов.','I’m ready. (a man speaking)'],['Она должна работать.','She has to work.'],['Вы правы.','You’re right.']]],
['tip','<b>до́лжен, должна́, должно́, должны́</b> + infinitive is the usual way to say “must”.']],
v:[['больше','more; bigger'],['меньше','less; smaller'],['лучше','better'],['хуже','worse'],['самый','the most'],['чем','than'],['должен','must; has to'],['готовый','ready'],['молодой','young'],['быстро','quickly'],['прав','right (not wrong)'],['рад','glad']],
q:[['f','Москва больше, ___ Казань.','чем','Moscow is bigger than Kazan.'],['c','Comparative of “хорошо”?',['лучше','хорошее','хуже']],['f','Она ___ работать. (must)','должна','She has to work.'],['c','“Она старше брата” means…',['She’s older than her brother','She is her brother’s boss','Her old brother']],['b','Вы правы.','You are right.'],['l','сегодня теплее, чем вчера']]},

{id:'clauses',lv:'B1',t:'Linking ideas: который, что, чтобы',s:'The key to long sentences',b:[
['p','<b>кото́рый</b> means “who”, “which” or “that”. It takes its <b>gender and number</b> from the noun before the comma, and its <b>case</b> from its job in the new clause.'],
['ex',[['Это человек, который живёт рядом.','This is the man who lives next door.'],['Книга, которую я читаю, очень интересная.','The book I’m reading is very interesting.'],['Друг, с которым я работаю, из Киева.','The friend I work with is from Kyiv.'],['Дом, в котором мы жили, был старый.','The house we lived in was old.']]],
['p','<b>что</b> (that) can never be left out, and there’s always a comma: <i>Я зна́ю, <b>что</b> ты прав.</i>'],
['p','<b>что́бы</b> means “in order to” with an infinitive, or “that” after a wish. After a wish the verb is in the <b>past</b> form, even though it’s about the future.'],
['ex',[['Я учусь, чтобы найти хорошую работу.','I’m studying in order to find a good job.'],['Она хочет, чтобы я пришёл.','She wants me to come.']]],
['t',['Russian','English','Russian','English'],[['потому́ что','because','поэ́тому','so, therefore'],['е́сли','if','когда́','when'],['хотя́','although','пока́','while, until'],['что́бы','in order to','как бу́дто','as if']]],
['tip','“If” about the future uses the future in both halves: <i>Е́сли бу́дет дождь, мы оста́немся до́ма.</i>']],
v:[['который','who; which; that'],['чтобы','in order to; that'],['потому что','because'],['поэтому','so; therefore'],['если','if'],['когда','when'],['хотя','although'],['человек','person; man'],['найти','to find'],['учиться','to study'],['дождь','rain'],['остаться','to stay']],
q:[['f','Это человек, ___ живёт рядом.','который','This is the man who lives next door.'],['f','Книга, ___ я читаю, интересная.','которую','The book I’m reading is interesting.'],['c','“She wants me to come”:',['Она хочет, чтобы я пришёл.','Она хочет меня прийти.','Она хочет, что я приду.']],['c','“поэтому” means…',['therefore','because','although','if']],['b','Я знаю, что ты прав.','I know that you are right.'],['l','если будет дождь, я останусь дома']]},

{id:'conditional',lv:'B1',t:'Would, please, and let’s',s:'я бы хотел; скажите; давайте',b:[
['p','“Would” is easy: <b>past tense + бы</b>. There’s only one form, for present, past and future.'],
['ex',[['Я бы хотел чашку кофе.','I’d like a cup of coffee.'],['Если бы у меня было время, я бы поехал.','If I had time, I would go.'],['Вы не могли бы мне помочь?','Could you help me?']]],
['p','<b>Requests.</b> Take the они-form and replace the ending with <b>-й</b> (after a vowel) or <b>-и</b>. Add <b>-те</b> for вы.'],
['t',['Infinitive','ты','вы'],[['чита́ть','чита́й!','чита́йте!'],['сказа́ть','скажи́!','скажи́те!'],['дать','дай!','да́йте!'],['ждать','подожди́!','подожди́те!']]],
['p','Aspect matters here too. To ask for something once, use the <b>perfective</b>: <i>Скажи́те!</i> For “don’t”, use <b>не + imperfective</b>: <i>Не говори́те!</i>'],
['ex',[['Скажите, пожалуйста, где метро?','Excuse me, where’s the metro?'],['Не забывай меня!','Don’t forget me!'],['Давайте пойдём в кино.','Let’s go to the cinema.'],['Пусть он сам решит.','Let him decide himself.']]],
['tip','Real condition: <b>если</b> + future. Unreal condition: <b>если бы</b> + past in both halves.']],
v:[['чашка','cup'],['подождать','to wait'],['решить','to decide; to solve'],['кино','cinema'],['пусть','let (him, them)'],['давайте','let’s'],['сам','oneself; himself'],['попробовать','to try'],['конечно','of course'],['может быть','maybe'],['просить','to ask for; to request']],
q:[['f','Я ___ хотел чашку кофе.','бы','I would like a cup of coffee.'],['c','A polite request to a stranger:',['Скажите, пожалуйста…','Скажи…','Говори!']],['c','“Don’t forget me!”',['Не забывай меня!','Не забыть меня!','Нет забывай меня!']],['c','“If I had time” (unreal):',['Если бы у меня было время','Если у меня есть время','Если у меня будет время']],['b','Вы не могли бы мне помочь?','Could you help me?'],['l','подождите, пожалуйста']]},

{id:'participles',lv:'B1',t:'Participles',s:'живущий, написанный, прочитав',b:[
['p','Written Russian squeezes whole clauses into one word. You rarely need to say these forms, but you’ll read them in every article. They work like adjectives.'],
['t',['Type','Ending','Example','Meaning'],[['doing now','-ущ- / -ющ- / -ащ- / -ящ-','живу́щий','who is living'],['who did','-вш-','прие́хавший','who arrived'],['being done','-ем- / -им-','люби́мый','loved, favourite'],['done','-нн- / -т-','напи́санный, откры́тый','written, opened']]],
['ex',[['Люди, живущие в этом доме, протестуют.','The people living in this building are protesting.'],['Письмо, написанное президентом, опубликовали вчера.','The letter written by the president was published yesterday.'],['Журналист, приехавший из Лондона, задал вопрос.','The journalist who had come from London asked a question.']]],
['p','The <b>short form</b> after “was” makes the passive: <i>Дом <b>был постро́ен</b> в 1900 году́.</i> The person who did it is in the instrumental.'],
['ex',[['Закон принят.','The law has been passed.'],['Магазин закрыт.','The shop is closed.']]],
['p','<b>Verbal adverbs</b> never change. <b>-я</b> means “while doing”, <b>-в</b> means “having done”.'],
['ex',[['Читая газету, он пил чай.','While reading the paper, he drank tea.'],['Прочитав письмо, она заплакала.','Having read the letter, she began to cry.']]],
['tip','Tap a participle, and the app shows the verb it comes from and what type it is.']],
v:[['построить','to build'],['открыть','to open'],['закрыть','to close'],['принять','to accept; to pass (a law)'],['закон','law'],['любимый','favourite; beloved'],['журналист','journalist'],['задать','to ask (a question); to set'],['опубликовать','to publish'],['известный','well-known'],['следующий','next; following']],
q:[['c','“живущий” means…',['who is living','lived in','having lived']],['c','“написанный” means…',['written','writing','who wrote']],['c','“Прочитав письмо…” means…',['Having read the letter…','While reading the letter…','To read the letter…']],['f','Дом был ___ в 1900 году. (построить)','построен','The house was built in 1900.'],['b','Магазин закрыт.','The shop is closed.'],['l','закон принят']]},

{id:'passive',lv:'B1',t:'Who did it? Often nobody says',s:'-ся, сообщают, стало известно',b:[
['p','Russian news has several ways of leaving out who did something.'],
['p','<b>1. The они-form with no subject:</b> “they say”, “people say”, “it’s said”.'],
['ex',[['Говорят, что зима будет холодной.','They say the winter will be cold.'],['Его арестовали в аэропорту.','He was arrested at the airport.'],['В городе строят новую школу.','A new school is being built in the city.']]],
['p','<b>2. Verbs in -ся / -сь.</b> This ending has several jobs: passive, “oneself”, “each other”, or simply part of the verb.'],
['t',['Job','Example','English'],[['passive','Дом стро́ится.','The house is being built.'],['oneself','Он мо́ется.','He’s washing (himself).'],['each other','Они́ встре́тились.','They met (each other).'],['part of the verb','Я бою́сь.','I’m afraid.'],['starts by itself','Фильм начина́ется.','The film is starting.']]],
['p','<b>3. Sentences with no subject:</b> <i>ста́ло изве́стно</i> (it became known), <i>мо́жно</i>, <i>ну́жно</i>, <i>не́ было</i>.'],
['ex',[['Как стало известно, переговоры начнутся завтра.','As has become known, the talks will begin tomorrow.'],['Решение было принято в понедельник.','The decision was taken on Monday.'],['В больнице не было врачей.','There were no doctors at the hospital.']]],
['tip','Translate these with an English passive, and long sentences become much simpler.']],
v:[['сообщать','to report'],['арестовать','to arrest'],['аэропорт','airport'],['строить','to build'],['начинаться','to begin'],['встретиться','to meet'],['бояться','to be afraid'],['решение','decision'],['переговоры','talks; negotiations'],['стать известно','to become known'],['оказаться','to turn out to be']],
q:[['c','“Его арестовали” means…',['He was arrested','He arrested them','They were arrested']],['c','“Дом строится” means…',['The house is being built','The house builds itself a wall','He is building a house']],['f','Фильм ___ в семь часов. (начинаться)','начинается','The film starts at seven.'],['c','“Говорят, что…” means…',['They say that…','They are talking','Say that…']],['b','В городе строят новую школу.','A new school is being built in the city.'],['l','решение было принято вчера']]},

{id:'news',lv:'B1',t:'Reading a newspaper',s:'Headlines, connectors and official style',b:[
['p','You now know enough grammar to start reading the news. These habits will help.'],
['p','<b>1. Headlines</b> drop verbs and use a dash or a colon: <i>Росси́я – Кита́й: но́вые перегово́ры</i>. A present-tense verb often means it has just happened.'],
['p','<b>2. Chains of genitives.</b> Read from left to right, adding “of” each time.'],
['ex',[['решение суда города Москвы','the decision of the court of the city of Moscow'],['министр иностранных дел Германии','the foreign minister of Germany (minister of foreign affairs of Germany)']]],
['p','<b>3. Who says so?</b> Sources come first or last: <b>по слова́м</b> + genitive (according to a person), <b>по да́нным</b> + genitive (according to data), <b>согла́сно</b> + dative (according to).'],
['ex',[['По словам министра, цены вырастут.','According to the minister, prices will rise.'],['По данным полиции, погибли два человека.','According to police, two people died.']]],
['p','<b>4. Connectors</b> show how ideas fit together.'],
['t',['Russian','English'],[['одна́ко','however'],['поэ́тому','therefore'],['кро́ме того́','besides, moreover'],['в то же вре́мя','at the same time'],['при э́том','at the same time, and yet'],['из-за + genitive','because of'],['несмотря́ на + accusative','despite'],['не то́лько … но и','not only … but also'],['то есть (т. е.)','that is']]],
['ex',[['Несмотря на протесты, закон приняли.','Despite the protests, the law was passed.'],['Однако ситуация не изменилась.','However, the situation did not change.']]],
['tip','Read the headline and first paragraph, then find the verb in each sentence and ask who (nominative) does what (accusative). Tap only the words that stop you.']],
v:[['однако','however'],['кроме того','besides; moreover'],['из-за','because of'],['несмотря на','despite'],['правительство','government'],['власть','power; authorities'],['война','war'],['цена','price'],['мнение','opinion'],['согласно','according to'],['погибнуть','to die (in an accident or war)'],['изменить','to change'],['общество','society']],
q:[['c','“По словам министра” means…',['According to the minister','In the minister’s words book','For the minister']],['c','“однако” means…',['however','therefore','besides','once']],['c','“решение суда” means…',['the court’s decision','the court decided','to decide on a court']],['f','___ на протесты, закон приняли.','несмотря','Despite the protests, the law was passed.'],['c','“из-за войны” means…',['because of the war','despite the war','after the war']],['b','Однако ситуация не изменилась.','However, the situation did not change.']]}
];

// Graded texts written for this course, with translations.
export const STORIES = [
{id:'s1',lv:'A1',t:'Утро в кафе',x:[['Сейчас восемь часов. Анна идёт в кафе.','It’s eight o’clock. Anna is going to a café.'],['Кафе маленькое, но красивое.','The café is small but beautiful.'],['«Доброе утро! Что вы хотите?» – говорит официант.','“Good morning! What would you like?” says the waiter.'],['«Кофе и хлеб с маслом, пожалуйста».','“A coffee and some bread and butter, please.”'],['Анна читает газету и пьёт кофе.','Anna reads the newspaper and drinks coffee.'],['Вот её брат Павел.','Here’s her brother Pavel.'],['Он хочет есть, но у него нет денег!','He’s hungry, but he has no money!'],['Анна говорит: «Ничего, у меня есть деньги».','Anna says: “Never mind, I have money.”']]},
{id:'s2',lv:'A1',t:'Моя семья',x:[['Меня зовут Миша, мне двенадцать лет.','My name is Misha, I’m twelve years old.'],['Мы живём в маленьком городе на море.','We live in a small town by the sea.'],['Моя мама врач, а папа учитель.','My mum is a doctor and my dad is a teacher.'],['У меня есть две сестры, но нет брата.','I have two sisters but no brother.'],['Нашу собаку зовут Белка. Она спит весь день.','Our dog is called Belka. She sleeps all day.'],['В воскресенье мы всегда обедаем с бабушкой.','On Sundays we always have lunch with grandma.'],['Она очень хорошо готовит.','She cooks very well.'],['Потом мы вместе гуляем на берегу.','Then we go for a walk together on the shore.']]},
{id:'s3',lv:'A2',t:'Я опоздал на поезд',x:[['Вчера я встал слишком поздно.','Yesterday I got up too late.'],['Я быстро взял сумку и побежал на вокзал.','I quickly grabbed my bag and ran to the station.'],['Когда я пришёл, поезд уже уехал.','When I arrived, the train had already left.'],['Следующий поезд был только через два часа.','The next train was only two hours later.'],['Я сел и начал читать книгу.','I sat down and began to read a book.'],['Рядом со мной сидела старая женщина, которая ехала в Казань.','Next to me sat an old woman who was travelling to Kazan.'],['Она рассказала мне о своей молодости, и мы много смеялись.','She told me about her youth, and we laughed a lot.'],['Теперь я рад, что опоздал.','Now I’m glad I was late.']]},
{id:'s4',lv:'A2',t:'Письмо через тридцать лет',x:[['Однажды утром к Кларе пришёл почтальон.','One morning a postman came to Klara’s.'],['Он дал ей письмо, которое выглядело очень старым.','He gave her a letter that looked very old.'],['«Извините, – сказал он, – это письмо опоздало на тридцать лет».','“I’m sorry,” he said, “this letter is thirty years late.”'],['Его нашли на почте за старым шкафом.','It had been found at the post office behind an old cupboard.'],['Клара открыла письмо и засмеялась.','Klara opened the letter and laughed.'],['В детстве она написала дяде, что хочет лошадь.','As a child she had written to her uncle that she wanted a horse.'],['Она сразу позвонила ему и прочитала письмо.','She phoned him at once and read out the letter.'],['«Лошадь дарить уже поздно, – ответил он, – но ты можешь приехать ко мне в гости».','“It’s too late to give you a horse,” he replied, “but you can come and visit me.”']]},
{id:'s5',lv:'B1',t:'Читатели спасли библиотеку',x:[['Маленькую библиотеку в городе Берёзовск должны были закрыть в конце года.','The small library in the town of Beryozovsk was due to be closed at the end of the year.'],['Из-за нехватки денег власти решили отказаться от учреждения, которое работает с 1954 года.','For lack of money, the authorities decided to give up the institution, which has been open since 1954.'],['Однако жители с этим не согласились.','However, the residents didn’t agree.'],['За несколько недель они собрали более двух тысяч подписей.','In a few weeks they collected more than two thousand signatures.'],['«Это единственное место, где дети могут бесплатно встречаться после школы», – говорит Надежда, дочь которой проводит там каждую среду.','“This is the only place where children can meet for free after school,” says Nadezhda, whose daughter spends every Wednesday there.'],['Увидев такую поддержку, мэр изменил своё мнение.','Having seen such support, the mayor changed his mind.'],['Библиотека останется открытой, если часть работы возьмут на себя волонтёры.','The library will stay open if volunteers take on part of the work.'],['По его словам, около пятидесяти человек уже готовы помочь.','According to him, about fifty people are already ready to help.']]},
{id:'s6',lv:'B1',t:'Ночные поезда возвращаются',x:[['Ночные поезда, о которых в Европе почти забыли, снова становятся популярными.','Night trains, which had almost been forgotten in Europe, are becoming popular again.'],['Они меньше загрязняют воздух, чем самолёты, и позволяют сэкономить на гостинице.','They pollute the air less than planes and let people save on a hotel.'],['Однако на пути их развития есть несколько препятствий.','However, there are several obstacles to their development.'],['Спальные вагоны стоят дорого, и сейчас их не хватает.','Sleeping cars are expensive, and there aren’t enough of them at the moment.'],['Кроме того, ночью часто ремонтируют пути, поэтому поезда опаздывают.','Besides, tracks are often repaired at night, so trains run late.'],['По мнению пассажиров, государства должны тратить на это больше денег.','In passengers’ opinion, governments should spend more money on this.'],['«Билеты продаются за несколько часов», – рассказывает один из них.','“Tickets sell out within a few hours,” says one of them.'],['Если ничего не изменится, ночные поезда останутся редкостью.','If nothing changes, night trains will remain a rarity.']]}
];

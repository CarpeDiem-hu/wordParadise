// 内置课本词库（按年级/单元分级）
// 字段: [单词, 音标, 中文释义, 英文例句, 例句翻译, 单元/主题]

const RAW = {
  1: [
    ['hello', '/həˈləʊ/', '你好；喂', 'Hello! I am Lily.', '你好！我是莉莉。', '问候'],
    ['hi', '/haɪ/', '嗨；你好', 'Hi, Tom!', '嗨，汤姆！', '问候'],
    ['goodbye', '/ˌɡʊdˈbaɪ/', '再见', 'Goodbye, Miss Li.', '再见，李老师。', '问候'],
    ['apple', '/ˈæpl/', '苹果', 'I have an apple.', '我有一个苹果。', '水果'],
    ['banana', '/bəˈnɑːnə/', '香蕉', 'The banana is yellow.', '香蕉是黄色的。', '水果'],
    ['orange', '/ˈɒrɪndʒ/', '橙子', 'I like oranges.', '我喜欢橙子。', '水果'],
    ['cat', '/kæt/', '猫', 'The cat is cute.', '这只猫很可爱。', '动物'],
    ['dog', '/dɒɡ/', '狗', 'I like my dog.', '我喜欢我的狗。', '动物'],
    ['bird', '/bɜːd/', '鸟', 'A bird can fly.', '鸟会飞。', '动物'],
    ['red', '/red/', '红色的', 'The apple is red.', '苹果是红色的。', '颜色'],
    ['blue', '/bluː/', '蓝色的', 'The sky is blue.', '天空是蓝色的。', '颜色'],
    ['green', '/ɡriːn/', '绿色的', 'The tree is green.', '树是绿色的。', '颜色'],
    ['one', '/wʌn/', '一', 'I have one pen.', '我有一支笔。', '数字'],
    ['two', '/tuː/', '二', 'Two cats are sleeping.', '两只猫在睡觉。', '数字'],
    ['three', '/θriː/', '三', 'I see three birds.', '我看见三只鸟。', '数字'],
    ['book', '/bʊk/', '书', 'This is my book.', '这是我的书。', '学习'],
    ['pencil', '/ˈpensl/', '铅笔', 'I need a pencil.', '我需要一支铅笔。', '学习'],
    ['sun', '/sʌn/', '太阳', 'The sun is bright.', '太阳很明亮。', '自然']
  ],
  2: [
    ['mother', '/ˈmʌðə/', '妈妈', 'My mother is kind.', '我妈妈很和蔼。', '家庭'],
    ['father', '/ˈfɑːðə/', '爸爸', 'My father is tall.', '我爸爸很高。', '家庭'],
    ['sister', '/ˈsɪstə/', '姐姐；妹妹', 'I have a sister.', '我有一个姐姐。', '家庭'],
    ['brother', '/ˈbrʌðə/', '哥哥；弟弟', 'He is my brother.', '他是我的哥哥。', '家庭'],
    ['grandma', '/ˈɡrænmɑː/', '奶奶；外婆', 'Grandma makes cakes.', '奶奶做蛋糕。', '家庭'],
    ['rice', '/raɪs/', '米饭', 'I eat rice for lunch.', '我午饭吃米饭。', '食物'],
    ['noodles', '/ˈnuːdlz/', '面条', 'I like noodles.', '我喜欢面条。', '食物'],
    ['milk', '/mɪlk/', '牛奶', 'Drink some milk.', '喝点牛奶。', '食物'],
    ['egg', '/eɡ/', '鸡蛋', 'I want an egg.', '我想要一个鸡蛋。', '食物'],
    ['school', '/skuːl/', '学校', 'I go to school.', '我去上学。', '学习'],
    ['teacher', '/ˈtiːtʃə/', '老师', 'She is my teacher.', '她是我的老师。', '学习'],
    ['student', '/ˈstjuːdnt/', '学生', 'I am a student.', '我是学生。', '学习'],
    ['desk', '/desk/', '书桌', 'The book is on the desk.', '书在桌子上。', '学习'],
    ['yellow', '/ˈjeləʊ/', '黄色的', 'The banana is yellow.', '香蕉是黄色的。', '颜色'],
    ['fish', '/fɪʃ/', '鱼', 'I can see a fish.', '我能看见一条鱼。', '动物']
  ],
  3: [
    ['head', '/hed/', '头', 'Touch your head.', '摸摸你的头。', '身体'],
    ['eye', '/aɪ/', '眼睛', 'She has big eyes.', '她有大眼睛。', '身体'],
    ['nose', '/nəʊz/', '鼻子', 'The dog has a black nose.', '狗有黑鼻子。', '身体'],
    ['mouth', '/maʊθ/', '嘴', 'Open your mouth.', '张开嘴。', '身体'],
    ['hand', '/hænd/', '手', 'Wash your hands.', '洗手。', '身体'],
    ['foot', '/fʊt/', '脚', 'My foot hurts.', '我的脚疼。', '身体'],
    ['shirt', '/ʃɜːt/', '衬衫', 'He wears a white shirt.', '他穿着白衬衫。', '服装'],
    ['coat', '/kəʊt/', '外套', 'Put on your coat.', '穿上外套。', '服装'],
    ['shoes', '/ʃuːz/', '鞋', 'These shoes are new.', '这双鞋是新的。', '服装'],
    ['English', '/ˈɪŋɡlɪʃ/', '英语', 'I like English class.', '我喜欢英语课。', '学科'],
    ['math', '/mæθ/', '数学', 'Math is fun.', '数学很有趣。', '学科'],
    ['music', '/ˈmjuːzɪk/', '音乐', 'We have music on Monday.', '我们周一有音乐课。', '学科'],
    ['art', '/ɑːt/', '美术', 'I like art class.', '我喜欢美术课。', '学科'],
    ['rain', '/reɪn/', '雨', 'It is raining.', '正在下雨。', '天气'],
    ['snow', '/snəʊ/', '雪', 'I like snow.', '我喜欢雪。', '天气']
  ],
  4: [
    ['morning', '/ˈmɔːnɪŋ/', '早晨', 'Good morning!', '早上好！', '日常'],
    ['afternoon', '/ˌɑːftəˈnuːn/', '下午', 'Good afternoon!', '下午好！', '日常'],
    ['evening', '/ˈiːvnɪŋ/', '晚上', 'In the evening I read.', '晚上我读书。', '日常'],
    ['breakfast', '/ˈbrekfəst/', '早餐', 'I have breakfast at seven.', '我七点吃早餐。', '日常'],
    ['lunch', '/lʌntʃ/', '午餐', 'We have lunch at school.', '我们在学校吃午饭。', '日常'],
    ['dinner', '/ˈdɪnə/', '晚餐', 'Dinner is ready.', '晚饭好了。', '日常'],
    ['bus', '/bʌs/', '公共汽车', 'I go to school by bus.', '我坐公交上学。', '交通'],
    ['bike', '/baɪk/', '自行车', 'He rides a bike.', '他骑自行车。', '交通'],
    ['car', '/kɑː/', '小汽车', 'My father has a car.', '我爸爸有辆车。', '交通'],
    ['train', '/treɪn/', '火车', 'The train is fast.', '火车很快。', '交通'],
    ['windy', '/ˈwɪndi/', '有风的', 'It is windy today.', '今天有风。', '天气'],
    ['cloudy', '/ˈklaʊdi/', '多云的', 'It is cloudy.', '天气多云。', '天气'],
    ['sunny', '/ˈsʌni/', '晴朗的', 'It is a sunny day.', '这是个晴天。', '天气'],
    ['library', '/ˈlaɪbrəri/', '图书馆', 'I read in the library.', '我在图书馆读书。', '地点'],
    ['playground', '/ˈpleɪɡraʊnd/', '操场', 'We play on the playground.', '我们在操场玩。', '地点']
  ],
  5: [
    ['hobby', '/ˈhɒbi/', '爱好', 'My hobby is drawing.', '我的爱好是画画。', '爱好'],
    ['dance', '/dɑːns/', '跳舞', 'She can dance.', '她会跳舞。', '爱好'],
    ['swim', '/swɪm/', '游泳', 'I can swim fast.', '我能游得很快。', '爱好'],
    ['sing', '/sɪŋ/', '唱歌', "Let's sing a song.", '我们唱首歌吧。', '爱好'],
    ['read', '/riːd/', '阅读', 'I read every day.', '我每天阅读。', '爱好'],
    ['delicious', '/dɪˈlɪʃəs/', '美味的', 'The cake is delicious.', '蛋糕很美味。', '食物'],
    ['vegetable', '/ˈvedʒtəbl/', '蔬菜', 'Eat more vegetables.', '多吃蔬菜。', '食物'],
    ['hamburger', '/ˈhæmbɜːɡə/', '汉堡包', 'I want a hamburger.', '我想要个汉堡。', '食物'],
    ['travel', '/ˈtrævl/', '旅行', 'I love to travel.', '我喜欢旅行。', '旅行'],
    ['map', '/mæp/', '地图', 'Look at the map.', '看地图。', '旅行'],
    ['ticket', '/ˈtɪkɪt/', '票', 'I bought a ticket.', '我买了张票。', '旅行'],
    ['holiday', '/ˈhɒlədeɪ/', '假期', 'We had a happy holiday.', '我们过了个快乐的假期。', '旅行'],
    ['clever', '/ˈklevə/', '聪明的', 'He is a clever boy.', '他是个聪明的男孩。', '人物'],
    ['kind', '/kaɪnd/', '善良的', 'She is kind to others.', '她对别人很友善。', '人物'],
    ['friendly', '/ˈfrendli/', '友好的', 'My friend is friendly.', '我朋友很友好。', '人物']
  ],
  6: [
    ['doctor', '/ˈdɒktə/', '医生', 'My mother is a doctor.', '我妈妈是医生。', '职业'],
    ['nurse', '/nɜːs/', '护士', 'The nurse is busy.', '护士很忙。', '职业'],
    ['driver', '/ˈdraɪvə/', '司机', 'He is a bus driver.', '他是公交车司机。', '职业'],
    ['farmer', '/ˈfɑːmə/', '农民', 'The farmer works hard.', '农民很辛苦。', '职业'],
    ['police', '/pəˈliːs/', '警察', 'My uncle is a police officer.', '我叔叔是警察。', '职业'],
    ['healthy', '/ˈhelθi/', '健康的', 'Stay healthy.', '保持健康。', '健康'],
    ['exercise', '/ˈeksəsaɪz/', '锻炼', 'I exercise every morning.', '我每天早上锻炼。', '健康'],
    ['medicine', '/ˈmedsn/', '药', 'Take this medicine.', '吃了这个药。', '健康'],
    ['tooth', '/tuːθ/', '牙齿', 'Brush your teeth.', '刷牙。', '健康'],
    ['earth', '/ɜːθ/', '地球', 'We love the earth.', '我们热爱地球。', '环境'],
    ['water', '/ˈwɔːtə/', '水', 'Save water.', '节约用水。', '环境'],
    ['trees', '/triːz/', '树', 'Plant more trees.', '多种树。', '环境'],
    ['rubbish', '/ˈrʌbɪʃ/', '垃圾', "Don't drop rubbish.", '不要乱扔垃圾。', '环境'],
    ['future', '/ˈfjuːtʃə/', '未来', 'What will the future be like?', '未来会是什么样？', '未来'],
    ['dream', '/driːm/', '梦想', 'My dream is to fly.', '我的梦想是飞翔。', '未来']
  ],
  7: [
    ['grade', '/ɡreɪd/', '年级', 'I am in Grade Seven.', '我上七年级。', '校园'],
    ['classmate', '/ˈklɑːsmeɪt/', '同学', 'He is my classmate.', '他是我的同学。', '校园'],
    ['homework', '/ˈhəʊmwɜːk/', '作业', 'I do my homework at night.', '我晚上做作业。', '校园'],
    ['subject', '/ˈsʌbdʒɪkt/', '科目', 'My favorite subject is science.', '我最喜欢的科目是科学。', '校园'],
    ['difficult', '/ˈdɪfɪkəlt/', '困难的', 'Math is difficult for me.', '数学对我来说很难。', '形容词'],
    ['important', '/ɪmˈpɔːtnt/', '重要的', 'English is important.', '英语很重要。', '形容词'],
    ['interesting', '/ˈɪntrəstɪŋ/', '有趣的', 'This book is interesting.', '这本书很有趣。', '形容词'],
    ['boring', '/ˈbɔːrɪŋ/', '无聊的', 'The movie is boring.', '电影很无聊。', '形容词'],
    ['often', '/ˈɒfn/', '经常', 'I often play basketball.', '我经常打篮球。', '频率'],
    ['always', '/ˈɔːlweɪz/', '总是', 'He always helps me.', '他总是帮助我。', '频率'],
    ['never', '/ˈnevə/', '从不', 'I never eat junk food.', '我从不吃垃圾食品。', '频率'],
    ['usually', '/ˈjuːʒuəli/', '通常', 'I usually get up at six.', '我通常六点起床。', '频率'],
    ['because', '/bɪˈkɒz/', '因为', "I like it because it's fun.", '我喜欢它因为它有趣。', '连词'],
    ['question', '/ˈkwestʃən/', '问题', 'I have a question.', '我有个问题。', '校园'],
    ['answer', '/ˈɑːnsə/', '回答；答案', 'Please answer my question.', '请回答我的问题。', '校园']
  ],
  8: [
    ['journey', '/ˈdʒɜːni/', '旅程', 'The journey was long.', '旅程很漫长。', '经历'],
    ['adventure', '/ədˈventʃə/', '冒险', 'We had an adventure.', '我们经历了一次冒险。', '经历'],
    ['memory', '/ˈmeməri/', '记忆', 'I have happy memories.', '我有美好的回忆。', '经历'],
    ['mountain', '/ˈmaʊntən/', '山', 'We climbed the mountain.', '我们爬了山。', '自然'],
    ['river', '/ˈrɪvə/', '河流', 'The river is clean.', '河水很干净。', '自然'],
    ['forest', '/ˈfɒrɪst/', '森林', 'There is a forest nearby.', '附近有一片森林。', '自然'],
    ['ocean', '/ˈəʊʃn/', '海洋', 'The ocean is blue.', '大海是蓝色的。', '自然'],
    ['wild', '/waɪld/', '野生的', 'Wild animals are free.', '野生动物是自由的。', '自然'],
    ['protect', '/prəˈtekt/', '保护', 'We must protect animals.', '我们必须保护动物。', '环保'],
    ['pollution', '/pəˈluːʃn/', '污染', 'Air pollution is bad.', '空气污染很糟糕。', '环保'],
    ['recycle', '/ˌriːˈsaɪkl/', '回收利用', 'We should recycle paper.', '我们应该回收纸张。', '环保'],
    ['improve', '/ɪmˈpruːv/', '改善；提高', 'I want to improve my English.', '我想提高英语。', '成长'],
    ['confident', '/ˈkɒnfɪdənt/', '自信的', 'Be confident!', '自信一点！', '成长'],
    ['patient', '/ˈpeɪʃnt/', '有耐心的', 'Please be patient.', '请耐心一点。', '成长'],
    ['success', '/səkˈses/', '成功', 'Hard work leads to success.', '努力带来成功。', '成长']
  ],
  9: [
    ['science', '/ˈsaɪəns/', '科学', 'Science changes our life.', '科学改变生活。', '科学'],
    ['technology', '/tekˈnɒlədʒi/', '技术', 'Technology is developing fast.', '科技发展很快。', '科学'],
    ['invent', '/ɪnˈvent/', '发明', 'Who invented the phone?', '谁发明了电话？', '科学'],
    ['discover', '/dɪsˈkʌvə/', '发现', 'Scientists discovered a new star.', '科学家发现了一颗新星。', '科学'],
    ['energy', '/ˈenədʒi/', '能源', 'We need clean energy.', '我们需要清洁能源。', '科学'],
    ['environment', '/ɪnˈvaɪrənmənt/', '环境', 'Protect the environment.', '保护环境。', '社会'],
    ['society', '/səˈsaɪəti/', '社会', 'We live in a society.', '我们生活在社会中。', '社会'],
    ['culture', '/ˈkʌltʃə/', '文化', 'Chinese culture is rich.', '中国文化博大精深。', '社会'],
    ['tradition', '/trəˈdɪʃn/', '传统', 'It is an old tradition.', '这是个古老的传统。', '社会'],
    ['develop', '/dɪˈveləp/', '发展', 'The city develops quickly.', '城市发展很快。', '社会'],
    ['education', '/ˌedʒuˈkeɪʃn/', '教育', 'Education is important.', '教育很重要。', '社会'],
    ['challenge', '/ˈtʃælɪndʒ/', '挑战', 'Life is full of challenges.', '生活充满挑战。', '成长'],
    ['achieve', '/əˈtʃiːv/', '实现；达到', 'You can achieve your dream.', '你能实现梦想。', '成长'],
    ['progress', '/ˈprəʊɡres/', '进步', 'I made great progress.', '我取得了很大进步。', '成长'],
    ['knowledge', '/ˈnɒlɪdʒ/', '知识', 'Knowledge is power.', '知识就是力量。', '成长']
  ]
}

// 生成带唯一 id 的词条
export const textbookWords = []
for (const [grade, list] of Object.entries(RAW)) {
  list.forEach(([word, phonetic, meaning, example, exampleCn, unit], i) => {
    textbookWords.push({
      id: `tb-${grade}-${String(i + 1).padStart(2, '0')}`,
      word,
      phonetic,
      meaning,
      example,
      exampleCn,
      grade: Number(grade),
      unit,
      source: 'textbook',
      addedAt: Date.now()
    })
  })
}

export const GRADE_LABELS = {
  1: '一年级', 2: '二年级', 3: '三年级', 4: '四年级', 5: '五年级',
  6: '六年级', 7: '七年级', 8: '八年级', 9: '九年级'
}

export const ALL_GRADES = Object.keys(GRADE_LABELS).map(Number)

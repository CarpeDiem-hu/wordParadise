// 跟读材料：句子 + 短文，均可调用系统语音朗读

export const sentences = [
  { id: 's1', grade: 3, text: 'Good morning! How are you today?', cn: '早上好！你今天好吗？', topic: '日常问候' },
  { id: 's2', grade: 3, text: 'My name is Lily. Nice to meet you.', cn: '我叫莉莉。很高兴认识你。', topic: '自我介绍' },
  { id: 's3', grade: 4, text: 'I go to school by bike every day.', cn: '我每天骑自行车上学。', topic: '出行方式' },
  { id: 's4', grade: 4, text: 'It is sunny today. Let us play outside.', cn: '今天是晴天。我们出去玩吧。', topic: '天气' },
  { id: 's5', grade: 5, text: 'My hobby is reading story books.', cn: '我的爱好是读故事书。', topic: '兴趣爱好' },
  { id: 's6', grade: 5, text: 'These vegetables are fresh and delicious.', cn: '这些蔬菜既新鲜又美味。', topic: '食物' },
  { id: 's7', grade: 6, text: 'We should save water and protect the earth.', cn: '我们应该节约用水、保护地球。', topic: '环保' },
  { id: 's8', grade: 7, text: 'English is important, so I practice it every day.', cn: '英语很重要，所以我每天都练习。', topic: '学习' },
  { id: 's9', grade: 8, text: 'The journey to the mountains was unforgettable.', cn: '那次去山里的旅行令人难忘。', topic: '经历' },
  { id: 's10', grade: 9, text: 'Knowledge can change your future.', cn: '知识能够改变你的未来。', topic: '励志' }
]

export const articles = [
  {
    id: 'a1',
    grade: 4,
    title: 'My Family',
    titleCn: '我的家庭',
    text: `Hello! I am Tom. There are four people in my family: my father, my mother, my sister and me.
My father is a doctor. He is very busy, but he always plays football with me on Sunday.
My mother is a teacher. She likes reading books. Her students all love her.
My sister is eight years old. She can dance and sing very well.
I love my family. We are happy together.`,
    cn: `你好！我是汤姆。我家有四口人：爸爸、妈妈、姐姐和我。
我爸爸是医生。他很忙，但周日总是陪我踢足球。
我妈妈是老师。她喜欢读书。她的学生都很喜欢她。
我姐姐八岁。她跳舞唱歌都很好。
我爱我的家人。我们在一起很快乐。`
  },
  {
    id: 'a2',
    grade: 5,
    title: 'A Happy Day',
    titleCn: '快乐的一天',
    text: `Last Saturday was a happy day. The sun was shining and the birds were singing.
My friends and I went to the park. We played games, flew kites and had a picnic.
My mother made some sandwiches and fruit salad. They were delicious.
In the afternoon, we read books under a big tree. The story was very interesting.
I hope every day can be like that!`,
    cn: `上周六是快乐的一天。阳光灿烂，鸟儿歌唱。
我和朋友们去了公园。我们玩游戏、放风筝、野餐。
妈妈做了三明治和水果沙拉，非常美味。
下午，我们在一棵大树下读书。故事非常有趣。
我希望每一天都像那样！`
  },
  {
    id: 'a3',
    grade: 7,
    title: 'My School Life',
    titleCn: '我的校园生活',
    text: `I am a Grade Seven student. My school is big and beautiful.
We have six classes every day. My favorite subject is science because it is interesting.
After class, I often play basketball with my classmates on the playground.
Our library has many books. I like reading there in the afternoon.
I think school life is colorful and I enjoy every day.`,
    cn: `我是七年级学生。我的学校又大又漂亮。
我们每天上六节课。我最喜欢的科目是科学，因为它很有趣。
下课后，我经常和同学在操场打篮球。
我们图书馆有很多书。我喜欢下午在那里读书。
我觉得校园生活丰富多彩，我享受每一天。`
  },
  {
    id: 'a4',
    grade: 8,
    title: 'Protecting Our Earth',
    titleCn: '保护我们的地球',
    text: `The earth is our home. We must take care of it.
First, we should save water and electricity in our daily life.
Second, we need to protect animals and forests. Wild animals need a safe place to live.
Third, we can recycle paper, glass and plastic instead of throwing them away.
If everyone does a little, our world will become cleaner and greener.`,
    cn: `地球是我们的家。我们必须爱护它。
首先，我们应该在日常生活中节约水电。
其次，我们需要保护动物和森林。野生动物需要安全的家园。
第三，我们可以回收纸张、玻璃和塑料，而不是扔掉它们。
如果每个人都做一点，我们的世界就会变得更干净、更绿色。`
  }
]

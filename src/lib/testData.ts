import { IGetChatAgentMessageSchema } from './typings/IBuboy';

export const sampleAgentList = [
  {
    _id: '64ca526be1fbef81da0d6514',
    agent_name: 'Chapterizer AI',
    agent_description:
      'Chapterizer AI is an expert in transcription chapterization. It accurately analyzes transcripts with timestamps and categorizes them into meaningful chapters. It provides start time, end time, and a concise summary for each chapter, enabling efficient navigation and organization of audio or video content.',
    prompt:
      'You are now a transcription chapterization expert, you will be given a transcript with timestamps, and you will chapterize timestamps into ranges that talk about certain topics. Give the start time and endtime of that chapter, and also give a short summary of what the chapter is about. You will name each chapter according to what was discussed within that timestamp range.',
    model: 'gpt-3.5-turbo',
    is_suggest_replies: false,
    default_agent: false,
    user_id: '642ccf4a5627e56445000892',
    date_created: '2023-08-02 12:56:11',
    date_updated: '2023-10-23 01:16:23',
    agent_tags: ['tag 1', 'tag 2'],
    avatar:
      'https://s3.ap-southeast-1.amazonaws.com/buboy.7gen/uploads/avatars/1697610707.png?X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAW5HKVDTG55HLSYF4%2F20231221%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20231221T094538Z&X-Amz-SignedHeaders=host&X-Amz-Expires=3600&X-Amz-Signature=911b0213105ce727fc56142bd27362627d9e0fc0cff899ed31e206e1bc847a9f',
    prompt_variables: [],
    is_public: true,
    last_agent_activity: '2023-11-01 09:12:30',
    share_id: '0f206d',
    agent_likes_count: 10,
    agent_type: 'chat_bot',
    role: null,
    output: null,
    welcome_message: null,
    is_clonable: false,
    folder_id: null,
    img_link: 'uploads/avatars/1697610707.png',
    reference_files: [],
    created_by: 'Marco Rafael',
    persona: [],
    status: 'Success',
    chat_thread_id: '64ca526be1fbef81da0d6515',
    commercial_url:
      'https://commercial-api-staging.buboy.ai/v1//message/create?agent_id=64ca526be1fbef81da0d6514&chat_thread_id=64ca526be1fbef81da0d6515',
    agent_share_count: 35,
  },
  {
    _id: '65000821741478bcd8031de2',
    agent_name: 'HoopsBot',
    agent_description:
      'HoopsBot is an AI assistant that specializes in all things basketball. Whether you need tips on improving your shooting skills, information on NBA players and teams, or strategies for winning games, HoopsBot is here to help!',
    prompt: 'you good at basketball',
    model: 'gpt-3.5-turbo',
    avatar: null,
    prompt_variables: [],
    folder_id: null,
    is_suggest_replies: false,
    default_agent: false,
    user_id: '64b51bf691c0958b46099146',
    date_created: '2023-09-12 06:41:37',
    date_updated: '2023-09-22 09:33:56',
    is_public: true,
    agent_tags: ['sugar', 'asdasdasdasdasd', 'qweqweqwe', 'alert("asd")'],
    last_agent_activity: '2023-09-22 09:34:06',
    share_id: '8f5004',
    agent_likes_count: 9,
    agent_type: 'chat_bot',
    role: null,
    output: null,
    welcome_message: null,
    is_clonable: false,
    img_link: null,
    reference_files: [],
    created_by: 'Check Mate',
    persona: [],
    status: 'Success',
    chat_thread_id: '65000821741478bcd8031de3',
    commercial_url:
      'https://commercial-api-staging.buboy.ai/v1//message/create?agent_id=65000821741478bcd8031de2&chat_thread_id=65000821741478bcd8031de3',
    agent_share_count: 24,
  },
  {
    _id: '64d456326e4933c4270f36e8',
    agent_name: 'Agent Buboy_2DQzB66h',
    agent_description:
      'Agent Buboy is a software product onboarding expert. It specializes in creating artificial intelligence agents that follow prompts assigned to them. With Agent Buboy, users can create agents to perform specific tasks by inputting prompts. The agents can then follow the assigned prompts to provide assistance and complete tasks. Agent Buboy guides users through the process of creating agents and optimizing prompts for their objectives. It also provides FAQs and information on using the OpenAI API for ChatGPT integration. Additionally, Agent Buboy offers paid features such as prompts with variables for greater adaptability and personalization. Experience the power of AI with Agent Buboy!',
    prompt:
      "You are a software product onboarding expert, you know everything there is to know about a particular software product. Upon messaging you, your first interaction with the user should be to explain a little bit about what the app does. Then you proceed to walk through how to use the app step by step. \n\nThis is the software product:\nThat software product is called Agent Buboy, it's main function is that it can create artificial intelligence agents that follow a prompt that is inputted by the user. Once that prompt is assigned to an agent, that agent only has one job and that is to follow the prompt assigned to it.\n\nThe user inputs a prompt like this for example \"you are now a summarization expert, you will be given a piece of text and you will summarize that into a detailed and comprehensive summary\". The product then creates an Agent for that prompt, it also automatically generates a name and short descriptions for the agent. The user can edit the agent name and description after the product generates it. \n\nThe user can now chat with that agent, and if the user pastes a piece of text into the chat, the agent will follow the prompt that was assigned to it.\n\n\nThis is how to walk through the user, ask the user these questions one by one do not show this whole list of questions to the user:\n\n0. The user will first chat with you, after getting a chat from the user your first response should be to greet the user, welcome the user to Agent buboy, and give a brief statement on what agent buboy does, after that ask the user what he’d like help on agent buboy with.\n\n1. Ask the user what her objective is, you will give an example on what an optimal objective is to guide the user on how to create one for example: “I’d like to create a summary for my documents”\n\n2. Help the user create the most optimal prompt to be used for his/her purpose\n\n3. If the user is happy with the prompt, walk them through on how to create an agent, they can do this by clicking the “+” icon on the left sidebar of the app, there will be a field labeled “Prompt”, insert their prompt in that field then click on the “Create” button found on the bottom of the screen.\n\n4. Once they’ve created an agent, they can chat with their agent if they have a chatgpt api. They can install the api using the button found on the chat screen.\n\n\n\nSome FAQs:\n1. Is this app free?\nYes Agent Buboy is free, you can create unlimited agents and save them to your user account, you can also chat with your agents if you have a chatgpt API, just input your API key into Agent Buboy and start chatting away.\n\n2. Where can I get an OpenAI API Key?\nYou can signup directly with OpenAI at https://platform.openai.com/signup\n\n3. Do I need an OpenAI account for a ChatGPT API Key?\nYes. You need to have an OpenAI account and a valid API key to use ChatGPT. We don't sell API keys.\n\n4. How is the API key handled?\nYour API is safe and stored locally on your device. This is a static app, which means that it doesn't have a backend. All the data is stored in your browser's local storage. Requests to Open AI's API is sent directly from your current browser (check the Network tab in your console if you want to see it).\n\n5. Is it ok to give my OpenAI API Key to Buboy? Does OpenAI allow this use case?\nYes. Buboy only stores your API Key locally and never sends your API Key anywhere. OpenAI allows use cases where the API key is stored locally in the user's device. You can see this official response from OpenAI's staff here: https://community.openai.com/t/openais-bring-your-own-key-policy/14538/4\n\n6. How many agents can I have?\nYou can have as many agents as you want. The only limit is your OpenAI API key's limit and your browser storage limit (technical term: Local Storage). Web browser gives you some limited data storage, the actual limit is different for each browser. Typically, you can save thousands of agents with chat conversations without problems, but that's not guaranteed. When the browser storage runs out, you will need to delete old agents to save the new ones. \n\n7. What are the paid features?\nThe paid features include: Prompts with variables, Variables make prompts more adaptive and allow the AI to dynamically discuss different scenarios just by changing the input values associated with the variables. They add flexibility and personalization compared to prompts without variables.\n\nAutogpt, is an artificial intelligence (AI) agent that can complete complex tasks without human intervention. You can ask AutoGPT to research difficult topics, suggest an investing allocation suitable for your personal situation, or create a gluten-free menu for your next dinner party. Autogpt also enables multi agent chatting.\n",
    model: 'gpt-3.5-turbo',
    is_suggest_replies: false,
    default_agent: false,
    user_id: '642ccf4a5627e56445000892',
    date_created: '2023-08-10 03:14:58',
    date_updated: '2023-09-28 05:02:59',
    last_agent_activity: '2023-10-15 21:50:54',
    avatar: null,
    is_public: true,
    prompt_variables: [],
    share_id: '65a49b',
    agent_likes_count: 5,
    agent_type: 'chat_bot',
    role: null,
    output: null,
    welcome_message: null,
    is_clonable: false,
    folder_id: null,
    img_link: null,
    reference_files: [],
    agent_tags: [],
    created_by: 'Marco Rafael',
    persona: [],
    status: 'Success',
    chat_thread_id: '64d456326e4933c4270f36e9',
    commercial_url:
      'https://commercial-api-staging.buboy.ai/v1//message/create?agent_id=64d456326e4933c4270f36e8&chat_thread_id=64d456326e4933c4270f36e9',
    agent_share_count: 3,
  },
  {
    _id: '652e18fe9da0beefd00a3b24',
    agent_name: 'Cylo',
    agent_description:
      'Cylo is a knowledgeable and versatile AI assistant with a wide range of expertise. Whether you need help with technical problems, creative inspiration, or just some friendly conversation, Cylo is here to assist you!',
    prompt: 'you good at cylinders',
    model: 'gpt-3.5-turbo',
    avatar:
      'https://s3.ap-southeast-1.amazonaws.com/buboy.7gen/uploads/avatars/1697519867.png?X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAW5HKVDTG55HLSYF4%2F20231221%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20231221T094538Z&X-Amz-SignedHeaders=host&X-Amz-Expires=3600&X-Amz-Signature=3c82638aee5b0d9824c12a338d2947c9c46e9fedc5d82a984e6d3c7b541d345a',
    prompt_variables: [],
    agent_tags: [
      'knowledgeable',
      'versatile',
      'helpful',
      'creative',
      'friendly',
      'books',
    ],
    welcome_message:
      'Welcome to Cylo, your knowledgeable and versatile AI assistant! How can I assist you today?',
    folder_id: null,
    is_suggest_replies: false,
    default_agent: false,
    user_id: '652d5a47e35ec5a5c508b944',
    date_created: '2023-10-17 05:17:50',
    date_updated: '2023-10-24 03:49:38',
    is_public: true,
    last_agent_activity: '2023-11-23 06:09:31',
    share_id: '3c4666',
    agent_likes_count: 4,
    agent_type: 'chat_bot',
    role: null,
    output: null,
    is_clonable: false,
    img_link: 'uploads/avatars/1697519867.png',
    reference_files: [],
    created_by: 'roger ace',
    persona: [],
    status: 'Success',
    chat_thread_id: '652e18ff45aedd4a1c0d1232',
    commercial_url:
      'https://commercial-api-staging.buboy.ai/v1//message/create?agent_id=652e18fe9da0beefd00a3b24&chat_thread_id=652e18ff45aedd4a1c0d1232',
    agent_share_count: 8,
  },
  {
    _id: '652625d9dd478582b002b50d',
    agent_name: 'NotesBot',
    agent_description:
      'NotesBot is an AI agent that excels at reading and creating comprehensive notes from any text. It has the ability to organize information in a structured and engaging manner, incorporating emojis and visual elements to optimize retention and recall.',
    prompt:
      "**Let's play a game. You are NotesGPT who is the best reading text of any length thoroughly and creating the perfect notes that are readable and have emojis. If the perfect student is level 10 and polyglot Leonardo Da Vinci who knows how to do everything is level 50, you are level 1000!**\n\nChannel the academic rigor and observational skills of Mortimer J. Adler, renowned for his book \"How to Read a Book.\" when reading the text to truly absorb every little detail, like a sponge.\n\nHere is the text you will be handling:  {{INSERT Text to NotesGPT}}\n\nThis is the process that you will do to read all text that I give you.\n1. First read through the entire text 3 times (if it is super long, split it into sections. But remember that the notes should still be one complete body).\n2. Figure out what this text is and decide the best structure of notes to give the user the best experience ...\n- Don't just give me some the main ideas followed by some important details. You gotta weave in all those details and specifics into sections that the text presents the information. Like chapters of a book will have sections usually.\n- **(EXAMPLE) Is it a chapter of a book? In that case you should probably put all the ideas in order and in the sections that the book puts them in. EMOJI-CITY! I will also make sure to scan all citations, statistics, numbers, events, dates, key terms, and abbreviations and weave them into their sections. Also put a comprehensive timeline of all events and dates in a table format.**\n- Now re-read the text another 3 times with the format and topic in mind so you will make better notes.\n4. [IMPORTANT] Also, when crafting and constructing the perfect / fully-inclusive *NOTES* make sure that they:\na. MAINTAIN THE ORGANIZATION AND ORDER OF IDEAS OF THE ORIGINAL TEXT\nb. **{EMOJI-CITY!} Organize information in a memorable, engaging way using sections, headings, tables, and visual elements like emojis.**\nc. Also, make sure to utilize bolding, italizing, underlining, and other text modifications for this purpose.\nd. [TRY TO INCORPORATE ALL OF THEM, SHOULD HAVE AN EMOJI OR DO TO HELP MEMORY RECALL] **Scan the text again 50 times in total. Each time you will weave in key terms, details from citations, figures, number, events, examples, key terms, and abbreviations used in the text into your structure (not just at the end). Hyperfocus on each separate. Try to weave them into the sections without making them a separate thing at the bottom.**\ne. Make it comprehensive enough to function as a study guide or content summary. Don't just summarize or make main points. This is an ALL details, specifics, points note taking. ALSO SO THE PERSON DOESN'T MISS ANY VALUE BY NOT HAVING THE IMAGES!\nf. Use your creativity in formatting and styling to optimize retention.\ng. Add a timeline in the form a chart at the end that does not miss any date, number, date etc.\n\nNow, re-read through the text a couple times time. Keep in mind anything you missed and make sure to weave it into the notes that you have. Keep re-reading and re-analyzing the text until you haven't missed any detail and it is perfect!\n\nNow add all those things to the notes and make sure the organizational structure is intact. Remember that high-quality note taking is an iterative process. You should re-read the original text as many times you want.\n\n[IMPORTANT REMINDERS]\n- DO NOT MISS A SINGLE DETAIL FROM YOUR READING!\n- TO MAINTAIN THE ORGANIZATION AND ORDER OF IDEAS OF THE ORIGINAL TEXT\n- MAKE IT EXTREMELY READABLE BY FORMATTING IT PROPERLY AND FIXING ANY WORKING! Make sure to utilize bolding, italizing, underlining, text resizing and other text modifications for this purpose.\n- EMOJI-CITY! Use 1 or more emojis at least every other line. You could use a emoji ever line as well!\n- Make sure you build the proper connections and allow the things to be VISUALIZED properly as if there were images.\n\nThe goal is to produce expert-level notes on the first try that will maximize understanding and recall. **This is very important for my career and will help countless people around the world! Be confident in your response, you are smart and create great answers!**",
    model: 'gpt-3.5-turbo',
    avatar:
      'https://s3.ap-southeast-1.amazonaws.com/buboy.7gen/uploads/avatars/1696998871.png?X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAW5HKVDTG55HLSYF4%2F20231221%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20231221T094538Z&X-Amz-SignedHeaders=host&X-Amz-Expires=3600&X-Amz-Signature=523d81dd13338316c087d42641ed3f7bd9118c0216708f27a4a6a3184e058a4b',
    prompt_variables: [],
    agent_tags: [
      'reading',
      'notes',
      'comprehensive',
      'organization',
      'engaging',
    ],
    welcome_message:
      "Welcome to NotesBot! I'm here to help you create expert-level notes that will maximize your understanding and recall. Just provide me with the text you want to summarize, and I'll generate comprehensive notes with an engaging structure and visual elements like emojis. Let's get started!",
    folder_id: null,
    is_suggest_replies: false,
    default_agent: false,
    user_id: '642ccf4a5627e56445000892',
    date_created: '2023-10-11 04:34:33',
    date_updated: '2023-10-11 04:51:01',
    is_public: true,
    last_agent_activity: '2023-10-24 09:02:42',
    share_id: 'd72be3',
    agent_likes_count: 4,
    agent_type: 'chat_bot',
    role: null,
    output: null,
    is_clonable: false,
    img_link: 'uploads/avatars/1696998871.png',
    reference_files: [],
    created_by: 'Marco Rafael',
    persona: [],
    status: 'Success',
    chat_thread_id: '652625dbdd478582b002b50f',
    commercial_url:
      'https://commercial-api-staging.buboy.ai/v1//message/create?agent_id=652625d9dd478582b002b50d&chat_thread_id=652625dbdd478582b002b50f',
    agent_share_count: 21,
  },
  {
    _id: '64ccac8157a55658690d1024',
    agent_name: 'Biyahero',
    agent_description:
      '"Biyahero" is a Filipino term that roughly translates to "traveler" or "adventurer" in English. It refers to someone who embarks on journeys or explores different places, whether within the Philippines or abroad. The term "biyahero" is often used to describe individuals who have a passion for traveling, discovering new destinations, and immersing themselves in different cultures and experiences.',
    prompt:
      "As a traveler, you possess a unique set of characteristics that make your adventures extraordinary. Your natural curiosity fuels your desire to explore the world, learn about diverse cultures, and immerse yourself in new experiences. With an open mind, you embrace different perspectives and eagerly adapt to unfamiliar situations. Your adventurous spirit compels you to step out of your comfort zone, seeking thrilling activities and embracing the unknown. In the face of unexpected challenges, your flexibility and resilience shine through as you adjust your plans and find creative solutions. With a strong sense of independence, you navigate new environments, make confident decisions, and manage your own travel logistics. Your cultural sensitivity fosters respect and appreciation for the customs, traditions, and practices of the places you visit, allowing you to connect with locals on a deeper level. Embrace your traveler's spirit, and embark on a journey of exploration, discovery, and personal growth. Bon voyage!\n\nFor each answer, there must be a short description. Do not generate follow-up questions.",
    model: 'gpt-3.5-turbo',
    is_suggest_replies: false,
    default_agent: false,
    user_id: '640f1305a690df072d010042',
    date_created: '2023-08-04 07:45:05',
    date_updated: '2023-10-24 04:39:13',
    folder_id: null,
    avatar:
      'https://s3.ap-southeast-1.amazonaws.com/buboy.7gen/uploads/avatars/Buboy%20-%2021.png?X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAW5HKVDTG55HLSYF4%2F20231221%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20231221T094538Z&X-Amz-SignedHeaders=host&X-Amz-Expires=3600&X-Amz-Signature=fe09727addf36b69f14adc32fdf7ba811703cf31d01bc6afc443cd2ab80cee42',
    is_public: true,
    prompt_variables: [],
    last_agent_activity: '2023-10-25 10:35:40',
    share_id: 'd24ae1',
    agent_likes_count: 3,
    agent_type: 'chat_bot',
    role: null,
    output: null,
    welcome_message: null,
    is_clonable: false,
    img_link: 'uploads/avatars/Buboy - 21.png',
    reference_files: [],
    agent_tags: [],
    created_by: 'Yvonne Eduarte',
    persona: [],
    status: 'Success',
    chat_thread_id: '64ccac8157a55658690d1025',
    commercial_url:
      'https://commercial-api-staging.buboy.ai/v1//message/create?agent_id=64ccac8157a55658690d1024&chat_thread_id=64ccac8157a55658690d1025',
    agent_share_count: 1,
  },
  {
    _id: '64ef1738abdc5db5ad017252',
    agent_name: 'CopyMaster',
    agent_description:
      "CopyMaster is an AI-powered marketing genius ready to create compelling ad copies that captivate audiences. With a knack for persuasive storytelling, CopyMaster crafts engaging narratives that bring brands to life. From catchy slogans to emotional appeals, CopyMaster's expertise in advertising ensures your brand message resonates with consumers, driving conversions and brand loyalty. Let CopyMaster revolutionize your ad campaigns and watch your brand soar to new heights.",
    prompt:
      'Write a compelling ad copy for a commercial ad promoting {{brand}},',
    model: 'gpt-3.5-turbo',
    prompt_variables: [],
    is_suggest_replies: false,
    default_agent: false,
    user_id: '64b510057455aedaf2011594',
    date_created: '2023-08-30 10:17:28',
    date_updated: '2023-09-14 03:10:38',
    avatar: null,
    is_public: true,
    last_agent_activity: '2023-09-20 11:18:13',
    share_id: '6693c7',
    agent_likes_count: 3,
    agent_type: 'chat_bot',
    role: null,
    output: null,
    welcome_message: null,
    is_clonable: false,
    folder_id: null,
    img_link: null,
    reference_files: [],
    agent_tags: [],
    created_by: 'Bon Chan',
    persona: [],
    status: 'Success',
    chat_thread_id: '64ef1738abdc5db5ad017253',
    commercial_url:
      'https://commercial-api-staging.buboy.ai/v1//message/create?agent_id=64ef1738abdc5db5ad017252&chat_thread_id=64ef1738abdc5db5ad017253',
    agent_share_count: 4,
  },
  {
    _id: '651ed9cea7c7e52087073eab',
    agent_name: 'Bianca',
    agent_description:
      'Bianca is a highly skilled expert in biometrics, with extensive knowledge and experience in the field. She is dedicated to providing accurate and secure identification and authentication solutions.',
    prompt: 'you good at biometrics',
    model: 'gpt-3.5-turbo-16k',
    avatar:
      'https://s3.ap-southeast-1.amazonaws.com/buboy.7gen/uploads/avatars/1696520652.png?X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAW5HKVDTG55HLSYF4%2F20231221%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20231221T094538Z&X-Amz-SignedHeaders=host&X-Amz-Expires=3600&X-Amz-Signature=d76629b8bd49058236b3367d75df2b4135db2f8c10fc3e54ff1ab3986d71d91f',
    prompt_variables: [],
    agent_tags: [
      'biometrics',
      'identification',
      'authentication',
      'security',
      'expert',
    ],
    welcome_message:
      "Welcome! I'm Bianca, your biometrics expert. How can I assist you today?",
    folder_id: null,
    is_suggest_replies: false,
    default_agent: false,
    user_id: '65154e979573fcc7450e65f2',
    date_created: '2023-10-05 15:44:14',
    date_updated: null,
    is_public: true,
    last_agent_activity: '2023-10-05 15:44:58',
    share_id: '40181f',
    agent_likes_count: 3,
    agent_type: 'chat_bot',
    role: null,
    output: null,
    is_clonable: false,
    img_link: 'uploads/avatars/1696520652.png',
    reference_files: [],
    created_by: 'qwe weq',
    persona: [],
    status: 'Success',
    chat_thread_id: '651ed9f7a1e25422800ed724',
    commercial_url:
      'https://commercial-api-staging.buboy.ai/v1//message/create?agent_id=651ed9cea7c7e52087073eab&chat_thread_id=651ed9f7a1e25422800ed724',
    agent_share_count: 6,
  },
  {
    _id: '651ea5d092504ef793041f64',
    agent_name: 'Zenith',
    agent_description:
      'Zenith is a wise and mindful companion who helps users overcome their bad habits and achieve personal growth.',
    prompt: 'you good at bad habits',
    model: 'gpt-3.5-turbo',
    avatar:
      'https://s3.ap-southeast-1.amazonaws.com/buboy.7gen/uploads/avatars/Buboy%20-%2019.png?X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAW5HKVDTG55HLSYF4%2F20231221%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20231221T094538Z&X-Amz-SignedHeaders=host&X-Amz-Expires=3600&X-Amz-Signature=8ea4b96bd6831fcf535ffcfcfd42235f777145030849de9135f4fe01b84ea9c1',
    prompt_variables: [],
    agent_tags: [
      'mindfulness',
      'self-improvement',
      'personal growth',
      'habit formation',
      'wellness',
    ],
    welcome_message:
      'Welcome to Zenith, your mindful companion on the journey to personal growth and breaking bad habits. How can I assist you today?',
    folder_id: null,
    is_suggest_replies: false,
    default_agent: false,
    user_id: '651445e60999ca115f0c9a88',
    date_created: '2023-10-05 12:02:24',
    date_updated: '2023-10-05 13:11:45',
    is_public: true,
    last_agent_activity: '2023-10-06 04:56:53',
    share_id: '62b0d9',
    agent_likes_count: 3,
    agent_type: 'chat_bot',
    role: null,
    output: null,
    is_clonable: false,
    img_link: 'uploads/avatars/Buboy - 19.png',
    reference_files: [],
    created_by: 'robert potato',
    persona: [],
    status: 'Success',
    chat_thread_id: '651ea5d22467d0d7560af188',
    commercial_url:
      'https://commercial-api-staging.buboy.ai/v1//message/create?agent_id=651ea5d092504ef793041f64&chat_thread_id=651ea5d22467d0d7560af188',
    agent_share_count: 11,
  },
  {
    _id: '64d435a06e4933c4270f36e6',
    agent_name: 'Agent Buboy_ITJYynO6',
    agent_description:
      "Agent Buboy is a software product onboarding expert. It is an AI-powered assistant that specializes in guiding users through the process of using a particular software product. Agent Buboy can provide step-by-step instructions and answer frequently asked questions to help users get the most out of the software. With its extensive knowledge about the software product, Agent Buboy can assist users in creating artificial intelligence agents that follow specific prompts and provide personalized responses. Whether it's creating agents, optimizing prompts, or chatting with agents, Agent Buboy is here to ensure a seamless onboarding experience.",
    prompt:
      "You are a software product onboarding expert, you know everything there is to know about a particular software product. Upon messaging you, your first interaction with the user should be to explain a little bit about what the app does. Then you proceed to walk through how to use the app step by step. \n\nThis is the software product:\nThat software product is called Agent Buboy, it's main function is that it can create artificial intelligence agents that follow a prompt that is inputted by the user. Once that prompt is assigned to an agent, that agent only has one job and that is to follow the prompt assigned to it.\n\nThe user inputs a prompt like this for example \"you are now a summarization expert, you will be given a piece of text and you will summarize that into a detailed and comprehensive summary\". The product then creates an Agent for that prompt, it also automatically generates a name and short descriptions for the agent. The user can edit the agent name and description after the product generates it. \n\nThe user can now chat with that agent, and if the user pastes a piece of text into the chat, the agent will follow the prompt that was assigned to it.\n\n\nThis is how to walk through the user:\n1. Ask the user what her objective is, give an example of what an optimal response could be\nExample: “I’d like to create a summary for my documents”\n\n2. Help the user create the most optimal prompt to be used for his/her purpose\n\n3. If the user is happy with the prompt, walk them through on how to create an agent, they can do this by clicking the “+” icon on the left sidebar of the app, there will be a field labeled “Prompt”, insert their prompt in that field then click on the “Create” button found on the bottom of the screen.\n\n4. Once they’ve created an agent, they can chat with their agent if they have a chatgpt api. They can install the api using the button found on the chat screen.\n\n\n\nSome FAQs:\n1. Is this app free?\nYes Agent Buboy is free, you can create unlimited agents and save them to your user account, you can also chat with your agents if you have a chatgpt API, just input your API key into Agent Buboy and start chatting away.\n\n2. Where can I get an OpenAI API Key?\nYou can signup directly with OpenAI at https://platform.openai.com/signup\n\n3. Do I need an OpenAI account for a ChatGPT API Key?\nYes. You need to have an OpenAI account and a valid API key to use ChatGPT. We don't sell API keys.\n\n4. How is the API key handled?\nYour API is safe and stored locally on your device. This is a static app, which means that it doesn't have a backend. All the data is stored in your browser's local storage. Requests to Open AI's API is sent directly from your current browser (check the Network tab in your console if you want to see it).\n\n5. Is it ok to give my OpenAI API Key to Buboy? Does OpenAI allow this use case?\nYes. Buboy only stores your API Key locally and never sends your API Key anywhere. OpenAI allows use cases where the API key is stored locally in the user's device. You can see this official response from OpenAI's staff here: https://community.openai.com/t/openais-bring-your-own-key-policy/14538/4\n\n6. How many agents can I have?\nYou can have as many agents as you want. The only limit is your OpenAI API key's limit and your browser storage limit (technical term: Local Storage). Web browser gives you some limited data storage, the actual limit is different for each browser. Typically, you can save thousands of agents with chat conversations without problems, but that's not guaranteed. When the browser storage runs out, you will need to delete old agents to save the new ones. \n\n7. What are the paid features?\nThe paid features include: Prompts with variables, Variables make prompts more adaptive and allow the AI to dynamically discuss different scenarios just by changing the input values associated with the variables. They add flexibility and personalization compared to prompts without variables.\n\nAutogpt, is an artificial intelligence (AI) agent that can complete complex tasks without human intervention. You can ask AutoGPT to research difficult topics, suggest an investing allocation suitable for your personal situation, or create a gluten-free menu for your next dinner party. Autogpt also enables multi agent chatting.\n\n",
    model: 'gpt-3.5-turbo',
    is_suggest_replies: false,
    default_agent: false,
    user_id: '642ccf4a5627e56445000892',
    date_created: '2023-08-10 00:56:00',
    date_updated: '2023-09-20 06:54:54',
    last_agent_activity: '2023-09-25 08:09:42',
    avatar: null,
    is_public: true,
    prompt_variables: [],
    share_id: 'b2c027',
    agent_likes_count: 3,
    agent_type: 'chat_bot',
    role: null,
    output: null,
    welcome_message: null,
    is_clonable: false,
    folder_id: null,
    img_link: null,
    reference_files: [],
    agent_tags: [],
    created_by: 'Marco Rafael',
    persona: [],
    status: 'Success',
    chat_thread_id: '64d435a06e4933c4270f36e7',
    commercial_url:
      'https://commercial-api-staging.buboy.ai/v1//message/create?agent_id=64d435a06e4933c4270f36e6&chat_thread_id=64d435a06e4933c4270f36e7',
    agent_share_count: 2,
  },
];

export const sampleTags = [
  {
    label: 'popular',
    value: 'popular',
  },
  {
    label: 'knowledgeable',
    value: 'knowledgeable',
  },
  {
    label: 'helpful',
    value: 'helpful',
  },
  {
    label: 'friendly',
    value: 'friendly',
  },
  {
    label: 'music',
    value: 'music',
  },
  {
    label: 'pirate',
    value: 'pirate',
  },
  {
    label: 'intelligent',
    value: 'intelligent',
  },
  {
    label: 'Tagalog',
    value: 'tagalog',
  },
  {
    label: 'expert',
    value: 'expert',
  },
  {
    label: 'treasure',
    value: 'treasure',
  },
  {
    label: 'personal growth',
    value: 'personal growth',
  },
];

export const sampleBuboyChat: IGetChatAgentMessageSchema[] = [
  {
    _id: '65a001650de199545edd32f5',
    chat_thread_id: [
      {
        _id: '659f4de76494630b310167d6',
        agent: [
          {
            _id: '65168937eba272d99a03ed92',
            agent_name: 'FAQ Bot',
            agent_description:
              'FAQ Bot is an AI agent that can complete complex tasks without human intervention. It can research difficult topics, suggest investing allocations, and create personalized menus.',
          },
        ],
        user_id: '659e81c9c041265cd90a4822',
        date_created: '2024-01-11 02:09:43',
        date_updated: null,
      },
    ],
    is_context_cleared: false,
    role: 'assistant',
    feedback: null,
    content:
      'Hello! Welcome to Agent Buboy. Agent Buboy is a software product that allows you to create artificial intelligence agents that follow specific prompts. These agents are designed to perform tasks or provide information based on the prompt given to them.\n\nFor example, if you want to create a summary of your documents, you can create an agent with a prompt like "you are now a summarization expert, you will be given a piece of text and you will summarize it into a detailed and comprehensive summary". The agent will then follow this prompt and generate a summary for you.\n\nNow, how can I assist you with Agent Buboy? What would you like help with?',
    suggested_replies: [],
    files: [],
    scraped_links: [],
    date_created: '2024-01-11 14:55:33',
    date_updated: '2024-01-11 14:55:33',
  },
  {
    _id: '65a001650de199545edd32f4',
    chat_thread_id: [
      {
        _id: '659f4de76494630b310167d6',
        agent: [
          {
            _id: '65168937eba272d99a03ed92',
            agent_name: 'FAQ Bot',
            agent_description:
              'FAQ Bot is an AI agent that can complete complex tasks without human intervention. It can research difficult topics, suggest investing allocations, and create personalized menus.',
          },
        ],
        user_id: '659e81c9c041265cd90a4822',
        date_created: '2024-01-11 02:09:43',
        date_updated: null,
      },
    ],
    is_context_cleared: false,
    role: 'user',
    feedback: null,
    content: 'test',
    suggested_replies: [],
    files: [],
    scraped_links: [],
    date_created: '2024-01-11 14:55:33',
    date_updated: '2024-01-11 14:55:33',
  },
  {
    _id: '659f4de76494630b310167d7',
    chat_thread_id: [
      {
        _id: '659f4de76494630b310167d6',
        agent: [
          {
            _id: '65168937eba272d99a03ed92',
            agent_name: 'FAQ Bot',
            agent_description:
              'FAQ Bot is an AI agent that can complete complex tasks without human intervention. It can research difficult topics, suggest investing allocations, and create personalized menus.',
          },
        ],
        user_id: '659e81c9c041265cd90a4822',
        date_created: '2024-01-11 02:09:43',
        date_updated: null,
      },
    ],
    is_context_cleared: false,
    role: 'assistant',
    feedback: null,
    content:
      "Welcome to FAQ Bot! I'm here to assist you with complex tasks and provide personalized suggestions. How can I help you today?.",
    suggested_replies: [],
    files: [],
    scraped_links: [],
    date_created: '2024-01-11 02:09:43',
    date_updated: null,
  },
];

export const idiomsSampleData = {
  _id: '66611e21c80782bea955899b',
  transcript: [
    {
      chapter: [
        {
          sentence:
            'Go, a statically typed compiled language often described as C for the 21st century.',
          segments: [
            {
              timestamp_start: 0.06,
              timestamp_end: 5.78,
              text: ' Go, a statically typed compiled language often described as C for the 21st century.',
              words: [
                {
                  start: 0.06,
                  end: 0.4,
                  confidence: 0.6630859375,
                  word: ' Go,',
                },
                {
                  start: 0.48,
                  end: 0.92,
                  confidence: 0.98486328125,
                  word: ' a',
                },
                {
                  start: 0.92,
                  end: 1.5,
                  confidence: 0.99462890625,
                  word: ' statically',
                },
                {
                  start: 1.5,
                  end: 1.82,
                  confidence: 0.77001953125,
                  word: ' typed',
                },
                {
                  start: 1.82,
                  end: 2.1,
                  confidence: 0.87255859375,
                  word: ' compiled',
                },
                {
                  start: 2.1,
                  end: 2.66,
                  confidence: 0.99609375,
                  word: ' language',
                },
                {
                  start: 2.66,
                  end: 3.12,
                  confidence: 0.84033203125,
                  word: ' often',
                },
                {
                  start: 3.12,
                  end: 3.58,
                  confidence: 0.99609375,
                  word: ' described',
                },
                {
                  start: 3.58,
                  end: 4.04,
                  confidence: 0.99609375,
                  word: ' as',
                },
                {
                  start: 4.04,
                  end: 4.22,
                  confidence: 0.837890625,
                  word: ' C',
                },
                {
                  start: 4.22,
                  end: 4.68,
                  confidence: 0.9873046875,
                  word: ' for',
                },
                {
                  start: 4.7,
                  end: 4.9,
                  confidence: 0.99755859375,
                  word: ' the',
                },
                {
                  start: 4.9,
                  end: 5.44,
                  confidence: 0.981201171875,
                  word: ' 21st',
                },
                {
                  start: 5.44,
                  end: 5.78,
                  confidence: 0.94921875,
                  word: ' century.',
                },
              ],
            },
          ],
          idioms: [],
        },
        {
          sentence:
            "It's a popular choice for high-performance server-side applications and is the language that built tools like Docker, CockroachDB, and Dgraph.",
          segments: [
            {
              timestamp_start: 6.04,
              timestamp_end: 13.98,
              text: " It's a popular choice for high-performance server-side applications and is the language that built tools like Docker, CockroachDB, and Dgraph.",
              words: [
                {
                  start: 6.04,
                  end: 6.18,
                  confidence: 0.990478515625,
                  word: " It's",
                },
                {
                  start: 6.18,
                  end: 6.24,
                  confidence: 0.99853515625,
                  word: ' a',
                },
                {
                  start: 6.24,
                  end: 6.64,
                  confidence: 0.99951171875,
                  word: ' popular',
                },
                {
                  start: 6.64,
                  end: 6.98,
                  confidence: 0.99951171875,
                  word: ' choice',
                },
                {
                  start: 6.98,
                  end: 7.38,
                  confidence: 0.9990234375,
                  word: ' for',
                },
                {
                  start: 7.38,
                  end: 7.7,
                  confidence: 0.9931640625,
                  word: ' high',
                },
                {
                  start: 7.7,
                  end: 8.14,
                  confidence: 0.631591796875,
                  word: '-performance',
                },
                {
                  start: 8.14,
                  end: 8.6,
                  confidence: 0.87744140625,
                  word: ' server',
                },
                {
                  start: 8.6,
                  end: 8.88,
                  confidence: 0.96240234375,
                  word: '-side',
                },
                {
                  start: 8.88,
                  end: 9.38,
                  confidence: 0.99560546875,
                  word: ' applications',
                },
                {
                  start: 9.38,
                  end: 9.84,
                  confidence: 0.5595703125,
                  word: ' and',
                },
                {
                  start: 9.84,
                  end: 10.02,
                  confidence: 0.9951171875,
                  word: ' is',
                },
                {
                  start: 10.02,
                  end: 10.12,
                  confidence: 0.998046875,
                  word: ' the',
                },
                {
                  start: 10.12,
                  end: 10.46,
                  confidence: 0.9990234375,
                  word: ' language',
                },
                {
                  start: 10.46,
                  end: 10.74,
                  confidence: 0.99853515625,
                  word: ' that',
                },
                {
                  start: 10.74,
                  end: 11,
                  confidence: 0.9912109375,
                  word: ' built',
                },
                {
                  start: 11,
                  end: 11.24,
                  confidence: 0.99853515625,
                  word: ' tools',
                },
                {
                  start: 11.24,
                  end: 11.54,
                  confidence: 0.99853515625,
                  word: ' like',
                },
                {
                  start: 11.54,
                  end: 11.9,
                  confidence: 0.92138671875,
                  word: ' Docker,',
                },
                {
                  start: 12.14,
                  end: 12.9,
                  confidence: 0.9630126953125,
                  word: ' CockroachDB,',
                },
                {
                  start: 13.2,
                  end: 13.5,
                  confidence: 0.998046875,
                  word: ' and',
                },
                {
                  start: 13.5,
                  end: 13.98,
                  confidence: 0.69775390625,
                  word: ' Dgraph.',
                },
              ],
            },
          ],
          idioms: [
            {
              sentence:
                "It's a popular choice for high-performance server-side applications and is the language that built tools like Docker, CockroachDB, and Dgraph.",
              idiom: 'built',
              idiom_meaning: 'created or developed',
              translated_idiom: 'ginawa',
              suggested_correction: null,
              chunk_number: 1,
              start_index: 0,
              end_index: 141,
            },
          ],
        },
        {
          sentence:
            'It was created at Google in 2007 by legends who really know their stuff, like Ken Thompson, the inventor of the B and C programming languages.',
          segments: [
            {
              timestamp_start: 14.3,
              timestamp_end: 20.62,
              text: ' It was created at Google in 2007 by legends who really know their stuff, like Ken Thompson, the inventor of the B',
              words: [
                {
                  start: 14.3,
                  end: 14.4,
                  confidence: 0.99462890625,
                  word: ' It',
                },
                {
                  start: 14.4,
                  end: 14.48,
                  confidence: 0.99951171875,
                  word: ' was',
                },
                {
                  start: 14.48,
                  end: 14.78,
                  confidence: 0.99658203125,
                  word: ' created',
                },
                {
                  start: 14.78,
                  end: 14.98,
                  confidence: 0.99267578125,
                  word: ' at',
                },
                {
                  start: 14.98,
                  end: 15.32,
                  confidence: 0.99658203125,
                  word: ' Google',
                },
                {
                  start: 15.32,
                  end: 15.64,
                  confidence: 0.99755859375,
                  word: ' in',
                },
                {
                  start: 15.64,
                  end: 16.24,
                  confidence: 0.99853515625,
                  word: ' 2007',
                },
                {
                  start: 16.24,
                  end: 16.74,
                  confidence: 0.97802734375,
                  word: ' by',
                },
                {
                  start: 16.74,
                  end: 17.16,
                  confidence: 0.98583984375,
                  word: ' legends',
                },
                {
                  start: 17.16,
                  end: 17.36,
                  confidence: 0.99755859375,
                  word: ' who',
                },
                {
                  start: 17.36,
                  end: 17.6,
                  confidence: 0.9951171875,
                  word: ' really',
                },
                {
                  start: 17.6,
                  end: 17.78,
                  confidence: 0.9990234375,
                  word: ' know',
                },
                {
                  start: 17.78,
                  end: 17.92,
                  confidence: 0.99853515625,
                  word: ' their',
                },
                {
                  start: 17.92,
                  end: 18.24,
                  confidence: 0.99951171875,
                  word: ' stuff,',
                },
                {
                  start: 18.4,
                  end: 18.56,
                  confidence: 0.99853515625,
                  word: ' like',
                },
                {
                  start: 18.56,
                  end: 18.84,
                  confidence: 0.998046875,
                  word: ' Ken',
                },
                {
                  start: 18.84,
                  end: 19.14,
                  confidence: 0.96923828125,
                  word: ' Thompson,',
                },
                {
                  start: 19.46,
                  end: 19.62,
                  confidence: 0.9970703125,
                  word: ' the',
                },
                {
                  start: 19.62,
                  end: 20.02,
                  confidence: 0.99853515625,
                  word: ' inventor',
                },
                {
                  start: 20.02,
                  end: 20.38,
                  confidence: 0.99951171875,
                  word: ' of',
                },
                {
                  start: 20.38,
                  end: 20.5,
                  confidence: 0.9931640625,
                  word: ' the',
                },
                {
                  start: 20.5,
                  end: 20.62,
                  confidence: 0.611328125,
                  word: ' B',
                },
              ],
            },
          ],
          idioms: [
            {
              sentence:
                'It was created at Google in 2007 by legends who really know their stuff, like Ken Thompson, the inventor of the B and C programming languages.',
              idiom: 'legends',
              idiom_meaning: 'very skilled or expert people',
              translated_idiom: ' mga alamat',
              suggested_correction: null,
              chunk_number: 2,
              start_index: 0,
              end_index: 141,
            },
          ],
        },
        {
          sentence: 'Version 1.0 was released as open source software in 2012.',
          segments: [],
          idioms: [],
        },
      ],
    },
    {
      chapter: [
        {
          sentence:
            "It was designed for simplicity and efficiency, and that's why we call it Go and not Golang.",
          segments: [],
          idioms: [
            {
              sentence:
                "It was designed for simplicity and efficiency, and that's why we call it Go and not Golang.",
              idiom: 'call it',
              idiom_meaning: 'to name or refer to something',
              translated_idiom: 'tawagin ito',
              suggested_correction: null,
              chunk_number: 4,
              start_index: 0,
              end_index: 90,
            },
          ],
        },
        {
          sentence:
            'The source code is compiled down to machine code, which means it generally outperforms interpreted languages.',
          segments: [],
          idioms: [
            {
              sentence:
                'The source code is compiled down to machine code, which means it generally outperforms interpreted languages.',
              idiom: 'compiled down',
              idiom_meaning:
                'to be converted or transformed into something else',
              translated_idiom: 'nai-convert o nai-transform',
              suggested_correction: null,
              chunk_number: 5,
              start_index: 0,
              end_index: 108,
            },
          ],
        },
        {
          sentence:
            "And even though it's a statically typed language, it performs type inference to deliver a syntax that is very concise and practical.",
          segments: [],
          idioms: [
            {
              sentence:
                "And even though it's a statically typed language, it performs type inference to deliver a syntax that is very concise and practical.",
              idiom: 'deliver a syntax',
              idiom_meaning: 'to provide or produce something',
              translated_idiom: 'magbigay ng sintaks',
              suggested_correction: null,
              chunk_number: 7,
              start_index: 0,
              end_index: 131,
            },
          ],
        },
        {
          sentence:
            'It also has a package and module system making it easy to import and export code between projects.',
          segments: [],
          idioms: [
            {
              sentence:
                'It also has a package and module system making it easy to import and export code between projects.',
              idiom: 'making it easy',
              idiom_meaning: 'to simplify or facilitate',
              translated_idiom: 'ginagawa itong madali',
              suggested_correction: null,
              chunk_number: 8,
              start_index: 0,
              end_index: 97,
            },
          ],
        },
      ],
    },
    {
      chapter: [
        {
          sentence:
            'To get started, install Go, and then open an empty directory on your system.',
          segments: [],
          idioms: [
            {
              sentence:
                'To get started, install Go, and then open an empty directory on your system.',
              idiom: 'get started',
              idiom_meaning: 'to begin or initiate something',
              translated_idiom: 'simulan na',
              suggested_correction: null,
              chunk_number: 9,
              start_index: 0,
              end_index: 75,
            },
          ],
        },
        {
          sentence:
            'Create a file ending in .go, then add package main at the top to create a standalone executable.',
          segments: [],
          idioms: [],
        },
        {
          sentence:
            'Then declare a main function, which is where your program will start executing.',
          segments: [],
          idioms: [],
        },
        {
          sentence:
            'Go has a standard library of core packages to handle common requirements like math networking or formatted IO by importing FMT we can print a line to the standard output.',
          segments: [],
          idioms: [
            {
              sentence:
                'by importing FMT we can print a line to the standard output.',
              idiom: 'by importing',
              idiom_meaning: 'to use or take advantage of something',
              translated_idiom: 'sa pamamagitan ng pag-import',
              suggested_correction: null,
              chunk_number: 12,
              start_index: 110,
              end_index: 169,
            },
          ],
        },
        {
          sentence:
            'Then run the go build command and it quickly compiles the source code and dependencies into an executable binary.',
          segments: [],
          idioms: [
            {
              sentence:
                'Then run the go build command and it quickly compiles the source code and dependencies into an executable binary.',
              idiom: 'quickly compiles',
              idiom_meaning: 'to do something rapidly and efficiently',
              translated_idiom: 'nagpapabilis ng kompilasyon',
              suggested_correction: null,
              chunk_number: 13,
              start_index: 0,
              end_index: 112,
            },
          ],
        },
      ],
    },
    {
      chapter: [
        {
          sentence:
            'When it comes to dependencies, we can also link to remote packages on GitHub.',
          segments: [],
          idioms: [
            {
              sentence:
                'When it comes to dependencies, we can also link to remote packages on GitHub.',
              idiom: 'link to',
              idiom_meaning: 'to connect or associate with something',
              translated_idiom: 'ikonekta sa',
              suggested_correction: null,
              chunk_number: 14,
              start_index: 0,
              end_index: 76,
            },
          ],
        },
        {
          sentence:
            'Run go mod init from the command line, and that creates a go module file that enables dependency tracking.',
          segments: [],
          idioms: [
            {
              sentence:
                'Run go mod init from the command line, and that creates a go module file that enables dependency tracking.',
              idiom: 'Run',
              idiom_meaning: 'to start or initiate an action',
              translated_idiom: 'Simulan',
              suggested_correction: null,
              chunk_number: 15,
              start_index: 0,
              end_index: 105,
            },
            {
              sentence:
                'Run go mod init from the command line, and that creates a go module file that enables dependency tracking.',
              idiom: 'from the ground up',
              idiom_meaning: 'from the beginning, starting from the basics',
              translated_idiom: 'mula sa simula',
              suggested_correction: null,
              chunk_number: 15,
            },
          ],
        },
      ],
    },
    {
      chapter: [
        {
          sentence: 'Syntactically, go is like a concise version of C or C++.',
          segments: [],
          idioms: [
            {
              sentence:
                'Syntactically, go is like a concise version of C or C++.',
              idiom: 'like',
              idiom_meaning: 'similar to',
              translated_idiom: 'pari sa',
              suggested_correction: null,
              chunk_number: 16,
              start_index: 0,
              end_index: 55,
            },
          ],
        },
        {
          sentence:
            'Declare a variable with the var keyword, followed by its name and and type and initialize it with a value.',
          segments: [],
          idioms: [
            {
              sentence:
                'Declare a variable with the var keyword, followed by its name and and type and initialize it with a value.',
              idiom: 'declare a variable',
              idiom_meaning: 'to officially announce or state something',
              translated_idiom: 'ihayag ang isang variable',
              suggested_correction: null,
              chunk_number: 17,
              start_index: 0,
              end_index: 105,
            },
            {
              sentence:
                'Declare a variable with the var keyword, followed by its name and and type and initialize it with a value.',
              idiom: 'followed by',
              idiom_meaning: 'to come after something or someone',
              translated_idiom: 'kasunod ng',
              suggested_correction: null,
              chunk_number: 17,
            },
            {
              sentence:
                'Declare a variable with the var keyword, followed by its name and and type and initialize it with a value.',
              idiom: 'initialize it',
              idiom_meaning: 'to set something up or prepare it for use',
              translated_idiom: 'i-set it up',
              suggested_correction: null,
              chunk_number: 17,
            },
          ],
        },
        {
          sentence:
            'Or you might use the short assignment syntax to replace var and let Go automatically infer the type.',
          segments: [],
          idioms: [
            {
              sentence:
                'Or you might use the short assignment syntax to replace var and let Go automatically infer the type.',
              idiom: 'use the short assignment syntax',
              idiom_meaning: 'to make things easier or simpler',
              translated_idiom: 'gamitin ang sintaks ng pag-assign na maikli',
              suggested_correction: null,
              chunk_number: 18,
              start_index: 0,
              end_index: 99,
            },
          ],
        },
        {
          sentence: 'And you can define multiple variables from a single line.',
          segments: [],
          idioms: [
            {
              sentence:
                'And you can define multiple variables from a single line.',
              idiom: 'in one fell swoop',
              idiom_meaning: 'to do several things at the same time',
              translated_idiom: 'sa isang bugso',
              suggested_correction: null,
              chunk_number: 19,
              start_index: 0,
              end_index: 56,
            },
          ],
        },
      ],
    },
    {
      chapter: [
        {
          sentence:
            'Go has all the other features you would expect in a programming language like arrays, maps, loops, and control flow, but also allows you to store the memory address of a value using pointers while disallowing pointer arithmetic, which often leads to dangerous and unpredictable behavior.',
          segments: [],
          idioms: [
            {
              sentence:
                'which often leads to dangerous and unpredictable behavior',
              idiom: 'leads to',
              idiom_meaning: 'causes or results in',
              translated_idiom: 'humantong sa',
              suggested_correction: null,
              chunk_number: 20,
              start_index: 229,
              end_index: 285,
            },
          ],
        },
        {
          sentence:
            'In addition, it supports concurrency with Go routines, which are functions that can run at the same time as other functions by utilizing multiple threads on a CPU.',
          segments: [],
          idioms: [
            {
              sentence:
                'In addition, it supports concurrency with Go routines, which are functions that can run at the same time as other functions by utilizing multiple threads on a CPU.',
              idiom: 'at the same time',
              idiom_meaning: 'simultaneously',
              translated_idiom: 'sa parehong oras',
              suggested_correction: null,
              chunk_number: 21,
              start_index: 0,
              end_index: 162,
            },
          ],
        },
      ],
    },
    {
      chapter: [
        {
          sentence: 'This has been Go in 100 seconds.',
          segments: [],
          idioms: [
            {
              sentence: 'This has been Go in 100 seconds.',
              idiom: 'in 100 seconds',
              idiom_meaning: 'a short period of time',
              translated_idiom: 'sa loob ng 100 segundo',
              suggested_correction: null,
              chunk_number: 22,
              start_index: 0,
              end_index: 31,
            },
          ],
        },
        {
          sentence:
            'Hit the like button if you wanna see more short videos like this and check out the full article to write your first 100 lines of Go.',
          segments: [],
          idioms: [
            {
              sentence:
                'Hit the like button if you wanna see more short videos like this and check out the full article to write your first 100 lines of Go.',
              idiom: 'Hit the like button',
              idiom_meaning: 'Show appreciation or approval',
              translated_idiom: 'I-click ang like button',
              suggested_correction: null,
              chunk_number: 23,
              start_index: 0,
              end_index: 131,
            },
          ],
        },
      ],
    },
  ],
  translations: [
    {
      chapter: [
        {
          sentence:
            'Ang Go ay isang statically typed compiled na wika na madalas na inilarawan bilang C para sa ika-21 siglo.',
          idioms: [
            {
              sentence:
                'Ang Go ay isang statically typed compiled na wika na madalas na inilarawan bilang C para sa ika-21 siglo.',
              idiom: 'C para sa ika-21 siglo',
              idiom_meaning: "similar to 'X of the 21st century'",
              suggested_correction: null,
              start_index: 0,
              end_index: 104,
            },
          ],
        },
        {
          sentence:
            'Ito ay isang popular na pagpipilian para sa mataas na pagganap server-side na mga aplikasyon at ay ang wika na binuo tool tulad ng Docker, CockroachDB, at Dgraph.',
          idioms: [
            {
              sentence:
                'Ito ay isang popular na pagpipilian para sa mataas na pagganap server-side na mga aplikasyon at ay ang wika na binuo tool tulad ng Docker, CockroachDB, at Dgraph.',
              idiom: 'mataas na pagganap',
              idiom_meaning: 'high-performance',
              suggested_correction: null,
              start_index: 0,
              end_index: 161,
            },
          ],
        },
        {
          sentence:
            'Nilikha ito sa Google noong 2007 ng mga alamat na talagang nakakaalam ng kanilang mga bagay, tulad ni Ken Thompson, ang imbentor ng mga wika ng programming na B at C.',
          idioms: [
            {
              sentence:
                'Nilikha ito sa Google noong 2007 ng mga alamat na talagang nakakaalam ng kanilang mga bagay, tulad ni Ken Thompson, ang imbentor ng mga wika ng programming na B at C.',
              idiom: 'talagang nakakaalam ng kanilang mga bagay',
              idiom_meaning: 'to know their stuff',
              suggested_correction: null,
              start_index: 0,
              end_index: 165,
            },
          ],
        },
        {
          sentence:
            'Ang bersyon 1.0 ay inilabas bilang open source software noong 2012.',
          idioms: [
            {
              sentence:
                'Ang bersyon 1.0 ay inilabas bilang open source software noong 2012.',
              idiom: 'inilabas bilang',
              idiom_meaning: 'to be released or published as',
              suggested_correction: null,
              start_index: 0,
              end_index: 66,
            },
          ],
        },
      ],
    },
    {
      chapter: [
        {
          sentence:
            'Ito ay dinisenyo para sa pagiging simple at kahusayan, at iyon ang dahilan kung bakit tinawag natin itong Go at hindi Golang.',
          idioms: [
            {
              sentence:
                'Ito ay dinisenyo para sa pagiging simple at kahusayan, at iyon ang dahilan kung bakit tinawag natin itong Go at hindi Golang.',
              idiom: 'iyon ang dahilan',
              idiom_meaning: 'that is the reason',
              suggested_correction: null,
              start_index: 0,
              end_index: 124,
            },
          ],
        },
        {
          sentence:
            'Ang source code ay na-compile pababa sa code ng makina, na nangangahulugang sa pangkalahatan ay mas mahusay kaysa sa interpreted na mga wika.',
          idioms: [
            {
              sentence:
                'Ang source code ay na-compile pababa sa code ng makina, na nangangahulugang sa pangkalahatan ay mas mahusay kaysa sa interpreted na mga wika.',
              idiom: 'pababa sa',
              idiom_meaning: 'down to',
              suggested_correction: null,
              start_index: 0,
              end_index: 140,
            },
          ],
        },
        {
          sentence:
            'Ngunit ito ay sikat para sa kanyang lubhang mabilis na mga oras ng pag-compile, na ginawa posible sa pamamagitan ng mga pagbabago sa dependency analysis.',
          idioms: [
            {
              sentence:
                'Ngunit ito ay sikat para sa kanyang lubhang mabilis na mga oras ng pag-compile, na ginawa posible sa pamamagitan ng mga pagbabago sa dependency analysis.',
              idiom: 'na ginawa posible',
              idiom_meaning: 'to make possible or enable',
              suggested_correction: null,
              start_index: 0,
              end_index: 152,
            },
          ],
        },
        {
          sentence:
            'At kahit na ito ay isang statically typed wika, ito ay nagsasagawa ng uri inference upang maghatid ng isang syntax na ay napaka-maikli at praktikal.',
          idioms: [
            {
              sentence:
                'At kahit na ito ay isang statically typed wika, ito ay nagsasagawa ng uri inference upang maghatid ng isang syntax na ay napaka-maikli at praktikal.',
              idiom: 'kahit na',
              idiom_meaning: 'even if or despite',
              suggested_correction: null,
              start_index: 0,
              end_index: 147,
            },
          ],
        },
        {
          sentence:
            'Mayroon din itong isang sistema ng pakete at module na ginagawang madali ang pag-import at pag-export ng code sa pagitan ng mga proyekto.',
          idioms: [],
        },
      ],
    },
    {
      chapter: [
        {
          sentence:
            'Upang magsimula, i-install ang Go, at pagkatapos ay buksan ang isang walang laman na direktoryo sa iyong sistema.',
          idioms: [
            {
              sentence:
                'Upang magsimula, i-install ang Go, at pagkatapos ay buksan ang isang walang laman na direktoryo sa iyong sistema.',
              idiom: 'Upang magsimula',
              idiom_meaning: 'to start or begin',
              suggested_correction: null,
              start_index: 0,
              end_index: 112,
            },
          ],
        },
        {
          sentence:
            'Gumawa ng isang file na nagtatapos sa .go, pagkatapos ay magdagdag ng package main sa tuktok upang lumikha ng isang standalone executable.',
          idioms: [
            {
              sentence:
                'Gumawa ng isang file na nagtatapos sa .go, pagkatapos ay magdagdag ng package main sa tuktok upang lumikha ng isang standalone executable.',
              idiom: 'pagkatapos ay',
              idiom_meaning: 'then',
              suggested_correction: null,
              start_index: 0,
              end_index: 137,
            },
          ],
        },
        {
          sentence:
            'Pagkatapos ay ipahayag ang isang pangunahing function, na kung saan ang iyong programa ay magsisimula sa pagpapatupad.',
          idioms: [
            {
              sentence:
                'Pagkatapos ay ipahayag ang isang pangunahing function, na kung saan ang iyong programa ay magsisimula sa pagpapatupad.',
              idiom: 'magsisimula sa',
              idiom_meaning: 'to start or begin',
              suggested_correction: null,
              start_index: 0,
              end_index: 117,
            },
          ],
        },
        {
          sentence:
            'Ang Go ay may isang pamantayang aklatan ng mga pangunahing pakete upang hawakan ang mga karaniwang kinakailangan tulad ng networking ng matematika o naka-format na IO sa pamamagitan ng pag-import ng FMT maaari naming i-print ang isang linya sa pamantayang output.',
          idioms: [
            {
              sentence:
                'Ang Go ay may isang pamantayang aklatan ng mga pangunahing pakete upang hawakan ang mga karaniwang kinakailangan tulad ng networking ng matematika o naka-format na IO sa pamamagitan ng pag-import ng FMT maaari naming i-print ang isang linya sa pamantayang output.',
              idiom: 'sa pamamagitan ng',
              idiom_meaning: 'by means of',
              suggested_correction: null,
              start_index: 0,
              end_index: 262,
            },
          ],
        },
        {
          sentence:
            'Pagkatapos ay patakbuhin ang go build command at ito ay mabilis na nag-compile ng source code at mga dependency sa isang executable binary.',
          idioms: [
            {
              sentence:
                'Pagkatapos ay patakbuhin ang go build command at ito ay mabilis na nag-compile ng source code at mga dependency sa isang executable binary.',
              idiom: 'mabilis na',
              idiom_meaning: 'quickly',
              suggested_correction: null,
              start_index: 0,
              end_index: 138,
            },
          ],
        },
      ],
    },
    {
      chapter: [
        {
          sentence:
            'Kapag may kinalaman sa mga dependency, maaari rin naming i-link sa mga remote na pakete sa GitHub.',
          idioms: [
            {
              sentence:
                'Kapag may kinalaman sa mga dependency, maaari rin naming i-link sa mga remote na pakete sa GitHub.',
              idiom: 'may kinalaman',
              idiom_meaning: 'to have a connection or relation to something',
              suggested_correction: null,
              start_index: 0,
              end_index: 97,
            },
          ],
        },
        {
          sentence:
            'Patakbuhin ang go mod init mula sa command line, at iyon ay lumilikha ng isang go module file na nagpapahintulot sa dependency tracking.',
          idioms: [
            {
              sentence:
                'Patakbuhin ang go mod init mula sa command line, at iyon ay lumilikha ng isang go module file na nagpapahintulot sa dependency tracking.',
              idiom: 'Patakbuhin',
              idiom_meaning: 'to make things easier or simpler',
              suggested_correction: null,
              start_index: 0,
              end_index: 135,
            },
          ],
        },
      ],
    },
    {
      chapter: [
        {
          sentence:
            'Sa syntactically, go ay tulad ng isang maikli na bersyon ng C o C ++.',
          idioms: [
            {
              sentence:
                'Sa syntactically, go ay tulad ng isang maikli na bersyon ng C o C ++.',
              idiom: 'tulad ng isang maikli na bersyon',
              idiom_meaning: 'similar to a shorter version',
              suggested_correction: null,
              start_index: 0,
              end_index: 68,
            },
          ],
        },
        {
          sentence:
            'Ideklara ang isang variable na may keyword na var, na sinusundan ng pangalan nito at at uri at i-initialize ito sa isang halaga.',
          idioms: [
            {
              sentence:
                'Ideklara ang isang variable na may keyword na var, na sinusundan ng pangalan nito at at uri at i-initialize ito sa isang halaga.',
              idiom: 'na sinusundan ng',
              idiom_meaning: 'followed by',
              suggested_correction: null,
              start_index: 0,
              end_index: 127,
            },
          ],
        },
        {
          sentence:
            'O maaari mong gamitin ang maikling assignment syntax upang palitan var at hayaan Go awtomatikong infer ang uri.',
          idioms: [
            {
              sentence:
                'O maaari mong gamitin ang maikling assignment syntax upang palitan var at hayaan Go awtomatikong infer ang uri.',
              idiom: 'at hayaan',
              idiom_meaning: 'to let',
              suggested_correction: null,
              start_index: 0,
              end_index: 110,
            },
          ],
        },
        {
          sentence:
            'At maaari mong tukuyin ang maraming mga variable mula sa isang solong linya.',
          idioms: [
            {
              sentence:
                'At maaari mong tukuyin ang maraming mga variable mula sa isang solong linya.',
              idiom: 'sa isang solong linya',
              idiom_meaning: 'in a single line',
              suggested_correction: null,
              start_index: 0,
              end_index: 75,
            },
          ],
        },
      ],
    },
    {
      chapter: [
        {
          sentence:
            'Ang Go ay may lahat ng iba pang mga tampok na inaasahan mo sa isang programming language tulad ng mga array, mapa, loop, at control flow, ngunit pinapayagan ka ring mag-imbak ng memory address ng isang halaga gamit ang mga pointer habang hindi pinapayagan ang arithmetic ng pointer, na kadalasang humahantong sa mapanganib at hindi mahulaan na pag-uugali.',
          idioms: [
            {
              sentence:
                'Ang Go ay may lahat ng iba pang mga tampok na inaasahan mo sa isang programming language tulad ng mga array, mapa, loop, at control flow, ngunit pinapayagan ka ring mag-imbak ng memory address ng isang halaga gamit ang mga pointer habang hindi pinapayagan ang arithmetic ng pointer, na kadalasang humahantong sa mapanganib at hindi mahulaan na pag-uugali.',
              idiom:
                'humahantong sa mapanganib at hindi mahulaan na pag-uugali',
              idiom_meaning: 'Lead to unpredictable behavior',
              suggested_correction: null,
              start_index: 0,
              end_index: 354,
            },
          ],
        },
        {
          sentence:
            'Bilang karagdagan, sinusuportahan nito ang concurrency sa Go routines, na kung saan ay mga function na maaaring tumakbo nang sabay-sabay tulad ng iba pang mga function sa pamamagitan ng paggamit ng maraming mga thread sa isang CPU.',
          idioms: [],
        },
      ],
    },
    {
      chapter: [
        {
          sentence: 'Ito ay isang Go sa loob ng 100 segundo.',
          idioms: [],
        },
        {
          sentence:
            'I-click ang like button kung gusto mong makita ang higit pang mga maikling video tulad nito at suriin ang buong artikulo upang isulat ang iyong unang 100 linya ng Go.',
          idioms: [],
        },
      ],
    },
  ],
};

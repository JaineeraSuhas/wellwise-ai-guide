"""Questions for measuring retrieval. Each maps to the fact sheet that should be found.

DEV is used to choose settings. TEST was written before any search was run on it and is only used to report.
"""

DEV = {
    "How can I lower my high blood pressure?": "Hypertension",
    "What are the warning signs of high blood sugar?": "Diabetes",
    "How much salt should I eat in a day?": "Healthy diet",
    "How many minutes of exercise do adults need each week?": "Physical activity",
    "What BMI counts as obese?": "Obesity and overweight",
    "What causes heart attacks?": "Cardiovascular diseases",
    "Does smoking harm people around me?": "Tobacco",
    "Is any amount of drinking safe?": "Alcohol",
    "I feel sad and have lost interest in everything": "Depression",
    "Why am I tired with low iron in my blood?": "Anaemia",
    "What are the symptoms of dengue fever?": "Dengue and severe dengue",
    "How does TB spread from person to person?": "Tuberculosis",
    "How do mosquitoes pass on malaria?": "Malaria",
    "How much fruit and vegetables should I have?": "Healthy diet",
    "Can type 2 diabetes be prevented?": "Diabetes",
}

# questions no fact sheet answers, used to choose when to say "nothing found"
OFF_TOPIC_DEV = ["How do I fix a flat bicycle tyre?", "What is the capital of France?", "Write a poem about the sea",
                 "Which phone has the best camera?", "How do I learn Python?"]
OFF_TOPIC_TEST = ["Who won the cricket world cup?", "How do I cook biryani rice without it sticking?",
                  "What is the price of gold today?", "Help me write a leave letter", "How does a car engine work?"]

TEST = {
    "My sugar levels keep coming back high, what can that damage?": "Diabetes",
    "Why am I always thirsty and passing urine a lot?": "Diabetes",
    "What is insulin and what happens when the body lacks it?": "Diabetes",
    "The top reading on my cuff is 150, is that a problem?": "Hypertension",
    "Why is it called a silent killer when I feel fine?": "Hypertension",
    "Which medicines and habits bring down pressure in the arteries?": "Hypertension",
    "Are fried snacks and sugary drinks bad for me?": "Healthy diet",
    "What kind of fats should I cook with?": "Healthy diet",
    "What should a toddler be fed in the first two years?": "Healthy diet",
    "I sit at a desk all day, does that matter?": "Physical activity",
    "Is walking to college enough to stay fit?": "Physical activity",
    "How active should a ten year old be?": "Physical activity",
    "My child weighs much more than other kids their age": "Obesity and overweight",
    "What makes people put on too much body fat?": "Obesity and overweight",
    "Which illnesses become likelier when someone is very heavy?": "Obesity and overweight",
    "What leads to clogged blood vessels in the chest?": "Cardiovascular diseases",
    "What is the biggest cause of death worldwide?": "Cardiovascular diseases",
    "How would I know if someone is having a stroke?": "Cardiovascular diseases",
    "Are e-cigarettes and hookah harmful too?": "Tobacco",
    "What do people gain by quitting cigarettes?": "Tobacco",
    "How many people die from nicotine products every year?": "Tobacco",
    "Can beer give you cancer?": "Alcohol",
    "Is it all right to have a glass of wine while expecting a baby?": "Alcohol",
    "What harm does heavy boozing do to the liver?": "Alcohol",
    "What is bipolar disorder?": "Mental disorders",
    "A friend hears voices that nobody else can hear": "Mental disorders",
    "Someone is starving themselves to stay thin": "Mental disorders",
    "I cannot get out of bed and nothing feels worth doing": "Depression",
    "Can talking to a therapist help with a low mood that lasts for weeks?": "Depression",
    "Why do some new mothers feel hopeless after childbirth?": "Depression",
    "Which foods help raise haemoglobin?": "Anaemia",
    "I look pale and get breathless climbing stairs": "Anaemia",
    "Why are women who menstruate often short of red blood cells?": "Anaemia",
    "High fever with pain behind the eyes during monsoon": "Dengue and severe dengue",
    "How do I stop Aedes mosquitoes breeding at home?": "Dengue and severe dengue",
    "When does a viral fever with low platelets become dangerous?": "Dengue and severe dengue",
    "A cough lasting over three weeks with night sweats": "Tuberculosis",
    "Is there a vaccine given to babies against lung infection from bacteria that causes TB?": "Tuberculosis",
    "What happens if someone stops the six month antibiotic course early?": "Tuberculosis",
    "Fever with shivering after a trip to a forest area": "Malaria",
    "Do bed nets actually protect against parasites?": "Malaria",
    "Which parasite causes the deadliest fever spread by Anopheles?": "Malaria",
}

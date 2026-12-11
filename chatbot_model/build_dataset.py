"""
build_dataset.py
Generates dataset.csv for FeastMate's intent classification chatbot.
16 intents, ~20 examples each, tailored to the app's real features
(Food categories: Burger/Pizza/Sides/Drinks, Order statuses, Group Ordering).
"""
import csv

data = {
    "greeting": [
        "hi", "hello", "hey there", "good morning", "good evening",
        "hey feastmate", "hi there", "yo", "hello bot", "hey", "assalam o alaikum",
        "salam", "hii", "heyy", "good afternoon", "hello can you help me",
        "hi i need help", "hey whats up", "hello there", "greetings"
    ],
    "goodbye": [
        "bye", "goodbye", "see you later", "talk to you later", "thanks bye",
        "ok bye", "gtg bye", "see ya", "catch you later", "bye bye",
        "thank you goodbye", "that's all bye", "im done bye", "ok thanks bye",
        "have a good day", "take care", "alright bye", "cya", "leaving now bye",
        "done here bye"
    ],
    "thanks": [
        "thanks", "thank you", "thanks a lot", "appreciate it", "thank you so much",
        "thanks for the help", "great thanks", "perfect thank you", "thankyou",
        "much appreciated", "thanks a ton", "cool thanks", "awesome thank you",
        "thanks buddy", "many thanks", "thanks for that", "ty", "thnx",
        "thank u", "thanks for helping"
    ],
    "bot_identity": [
        "who are you", "what are you", "are you a bot", "are you human",
        "what is your name", "tell me about yourself", "what can you do",
        "are you ai", "is this a real person", "who am i talking to",
        "what is feastmate ai", "introduce yourself", "what is your job",
        "are you a chatbot", "how do you work", "what are your capabilities",
        "can you help me with everything", "what services do you provide",
        "are you feastmate assistant", "explain what you do"
    ],
    "menu_inquiry": [
        "show me the menu", "what food do you have", "can i see the menu",
        "what's on the menu", "what do you serve", "show available food",
        "list all food items", "what can i order", "show me what you have",
        "display the menu please", "what items are available",
        "can you show the food list", "i want to see the menu",
        "what dishes do you offer", "show food options", "menu please",
        "what's available today", "give me the full menu",
        "what foods can i choose from", "show all items"
    ],
    "category_inquiry": [
        "do you have burgers", "show me pizzas", "what drinks do you have",
        "any sides available", "list all burgers", "show pizza options",
        "what drinks can i order", "do you sell fries", "show me the drinks menu",
        "what sides do you offer", "any burger options", "pizza menu please",
        "show sides category", "what's in the drinks category",
        "do you have soft drinks", "list pizza items", "burgers available",
        "show me sides", "drinks list please", "what pizzas are on the menu"
    ],
    "price_inquiry": [
        "how much is the burger", "what's the price of pizza",
        "how much does this cost", "price of fries please",
        "how much for a drink", "what is the cost of the meal",
        "how expensive is the pizza", "tell me the price",
        "how much do i have to pay", "price list please",
        "what's the rate of this item", "cost of burger combo",
        "how much for two pizzas", "give me the prices",
        "what does it cost", "price for sides please",
        "how much is a soft drink", "total cost of my order",
        "what's the price range", "cheapest item on the menu"
    ],
    "place_order_help": [
        "how do i place an order", "i want to order food",
        "help me order something", "how to add items to cart",
        "can you help me order", "guide me to place an order",
        "how do i checkout", "steps to order food",
        "i want to buy food", "how can i order a burger",
        "help me place my order", "how does ordering work here",
        "how to add to cart", "explain the ordering process",
        "i need to order something", "how do i buy pizza",
        "walk me through placing an order", "how to complete an order",
        "steps to checkout", "i want to place an order now"
    ],
    "order_status": [
        "where is my order", "what's the status of my order",
        "has my order been delivered", "track my order",
        "is my food ready", "when will my order arrive",
        "check my order status", "my order status please",
        "has my food left the kitchen", "is my order out for delivery",
        "order tracking please", "what happened to my order",
        "my order is taking too long", "did my order get confirmed",
        "status of order please", "is my order preparing",
        "when will my food be delivered", "check status of my last order",
        "my delivery status", "how long until my order arrives"
    ],
    "order_history": [
        "show my past orders", "what did i order before",
        "my order history please", "list my previous orders",
        "show all my orders", "what have i ordered in the past",
        "my previous order details", "can i see old orders",
        "show my order list", "history of my orders",
        "what did i buy last time", "show past purchases",
        "list of orders i made", "my orders so far",
        "past order details please", "show recent orders",
        "what orders have i placed", "review my order history",
        "my order log", "show me all orders i placed before"
    ],
    "group_order_help": [
        "how do i start a group order", "can i order with my friends",
        "how does group ordering work", "help me create a group order",
        "how to invite friends to my order", "start a group order please",
        "how do i split the bill", "can multiple people order together",
        "how to add friends to my cart", "explain group ordering",
        "how do i create a room for group order", "group order instructions",
        "how to order together with friends", "steps to start group ordering",
        "how does bill splitting work", "can i order as a group",
        "help with group order setup", "how to make a shared order",
        "guide me through group ordering", "how do i host a group order"
    ],
    "group_order_join": [
        "how do i join a group order", "i have a room code",
        "how to join my friend's order", "enter room code to join",
        "join group order please", "how do i use the room code",
        "can i join an existing group order", "join my friends order",
        "how to enter a group order room", "i want to join a group order",
        "add me to the group order", "how to become a group order member",
        "join order with room code", "how do i connect to my friends cart",
        "steps to join a group order", "let me join this order room",
        "how to join with a code", "connect me to group order",
        "i got invited to a group order how do i join",
        "join shared cart please"
    ],
    "payment_inquiry": [
        "what payment methods do you accept", "can i pay cash on delivery",
        "do you accept card payment", "how do i pay for my order",
        "is online payment available", "what are the payment options",
        "can i pay with card", "payment methods please",
        "how to pay for the order", "do you take cash",
        "is cash on delivery available", "what payment options do i have",
        "can i pay later", "how does payment work here",
        "accepted payment types", "do you support online payments",
        "how do i complete payment", "payment process please",
        "can i pay by card on delivery", "what's the payment procedure"
    ],
    "complaint": [
        "this is not what i ordered", "my order is wrong",
        "the food was cold", "my order never arrived",
        "this is taking too long", "i received the wrong item",
        "the app is not working properly", "my order is missing items",
        "this food tastes bad", "i am not happy with my order",
        "the delivery is late", "something is wrong with my order",
        "i want to complain", "the food quality was poor",
        "wrong item delivered", "my group order got cancelled unexpectedly",
        "this experience was disappointing", "i have an issue with my order",
        "the order got mixed up", "i want a refund"
    ],
    "affirm": [
        "yes", "yeah", "sure", "yes please", "of course",
        "correct", "that's right", "yup", "definitely", "absolutely",
        "yes that's correct", "confirmed", "sounds good", "okay yes",
        "yes go ahead", "right", "yes exactly", "true", "yes i agree", "affirmative"
    ],
    "deny": [
        "no", "nope", "not really", "no thanks", "not now",
        "no that's wrong", "i don't think so", "negative", "no way",
        "not interested", "no i don't want that", "nah",
        "definitely not", "that's incorrect", "no not that one",
        "cancel that", "i disagree", "no never mind", "not this one", "no stop"
    ],
    "fallback": [
        "asdkjhaskjd", "blah blah random text", "xyzabc123",
        "what is the meaning of life", "tell me a joke about space",
        "who won the world cup in 1998", "what's the weather like on mars",
        "can you write my essay", "solve this math equation for me",
        "qwertyuiop", "random gibberish text here", "12345",
        "tell me about quantum physics", "what is the capital of france",
        "sing me a song", "help me with my homework",
        "asjdkajd askdjaksjd", "i don't know what to say",
        "hjkasd asdasd", "completely unrelated question here"
    ],
}

rows = [(text, intent) for intent, examples in data.items() for text in examples]

with open("dataset.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(["text", "intent"])
    writer.writerows(rows)

print(f"Wrote {len(rows)} examples across {len(data)} intents to dataset.csv")
for intent, examples in data.items():
    print(f"  {intent}: {len(examples)}")

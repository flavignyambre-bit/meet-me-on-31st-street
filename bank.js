// The big bank. Everything here is added after the first lists in content.js.
// One line is one entry. Add new lines at the END of a list, never in the middle,
// so saved answers stay with their question.
{
const L = s => s.trim().split('\n').map(x => x.trim());
const add = (deck, s) => CONTENT.decks[deck].items.push(...L(s));
add('light', `
What is the best thing within arm's reach of you right now?
Which smell takes you straight back to being eight?
What would your coffee order say about you in a police report?
If your week were a film, what would the poster look like?
What is a hill you will happily die on that does not matter at all?
Which word do you find weirdly beautiful?
What did you last buy that made you feel like a different person?
What is your most controversial breakfast opinion?
Which cartoon character had your exact personality as a child?
What is the last photo you took, and why?
Which chore do you secretly enjoy?
What song would play when you walk into a room?
What is the strangest thing you believed as a child?
What are you pretending to understand at the moment?
If you could be brilliant at one instrument by tomorrow, which one?
What is the worst haircut you have ever had?
Which fictional house would you move into?
What would you name a boat?
What do you always forget to pack?
What is your signature dance move, honestly described?
Which superstition do you half believe?
What is the most grown-up thing you did this month?
What is the least grown-up thing you did this month?
Which shop could you happily get lost in?
What would you do with one extra hour every day?
What food did you hate as a child and love now?
Which accent do you find impossible to resist?
What is your phone wallpaper, and what is the story?
If you opened a restaurant, what would be the only thing on the menu?
What is the best free thing in your city?
What is a tiny thing that ruins your mood instantly?
What is a tiny thing that fixes it?
Which season of the year is most like you?
What would you bring to a picnic with ten strangers?
What was your very first online username?
What is the longest queue you have ever stood in, and was it worth it?
What outfit makes you feel unbeatable?
What do you do in the ten minutes before you fall asleep?
Which sport would you win a medal in if nobody else trained?
What is the last thing that made you say wow out loud?
If you were a street in your city, which one?
What would your autobiography be called?
Which quote or line do you repeat far too often?
What is the best sandwich you have ever had?
What was today's small victory?`);
add('us', `
What is the first detail about me you ever told someone else?
Which text from me do you still remember?
What is the most us thing that has ever happened to us?
Which of my jokes is the worst, and why did you laugh?
What do we do better than other couples?
What do you do differently since you met me?
Which meal is ours?
What did you feel the last time we said goodbye?
What did you feel the last time we said hello?
What is a side of me only you know?
Which fight taught us the most?
What little ritual of ours would you never give up?
What is a compliment from me that stayed with you?
When have I surprised you?
What do I always say that you can hear in my voice right now?
Which photo of me do you look at most?
When did you know you could tell me anything?
What is something we both pretend not to notice?
Which place feels like ours even though it belongs to everyone?
What did your friends say about me at first?
Which of my habits have you caught?
What do you think I love most about you?
What is the bravest thing we have done together?
What was going through your head on our first date?
When do you find me funniest?
What have I made easier for you?
What is a moment you wish we had on film?
What is one thing you would tell the two of us on day one?
Which film or series is about us without knowing it?
What is the nicest thing I have ever done without realising?
What are we surprisingly good at?
What do you miss about the very beginning?
What is better now than at the beginning?
What did you think love would be, before this?
What song would be on the soundtrack of our first month?
What is my most annoying habit that you would miss?
How would you describe my laugh to someone who has never heard it?
What is our best rainy-day memory?
If our story had chapters, what is this one called?
What do you hope I never change?`);
add('deep', `
What have you forgiven yourself for?
What is still waiting to be forgiven?
When was the last time you cried, and what was underneath it?
Which part of your childhood do you still carry gently?
What do you do when you feel jealous, before you tell anyone?
What does success look like when nobody is watching?
What would you do if you were not afraid of disappointing anyone?
Which friendship shaped you the most?
What do you wish people asked you more?
When do you feel lonely, even with people around?
What is something you used to be ashamed of and are not any more?
What makes you feel safe with someone?
What do you find hard to ask for?
Which version of yourself do you miss?
What does trust sound like to you?
What is a belief you changed your mind about?
What do you want to be remembered for by three people only?
When have you felt most proud of us?
What would you like to do differently when we argue?
What is a boundary you are learning to keep?
What do you think your parents got right?
What does rest look like for you, really?
What is one thing you never want us to stop talking about?
Which fear about the future comes back most often?
What helps when that fear comes back?
What is a loss that changed you?
What does your inner critic say, and what would I answer?
When was the last time you felt completely free?
What do you need to hear today?
How do you want to be loved when you are being difficult?
What is something you are grateful for that you rarely mention?
What do you think we should be more honest about?
What would make the distance feel ten percent lighter this week?
Which value would you never compromise on?
What are you still figuring out about yourself?
What kind of silence do you like?
What does growing old make you feel?
What did you learn from a love that ended?
What is the kindest thing a stranger did for you?
If you wrote to yourself of five years ago, what would the last line be?`);
add('future', `
What would our front door look like?
Which of us will talk to the plants?
What is the first big thing we should buy together?
What would we call a pet, and what kind?
Which country should we eat our way through?
What would our Sunday soundtrack be?
What is a skill we should have by forty?
Which festival or celebration should become ours?
What kind of neighbours will we be?
What would be on our fridge door?
If we took a year off, where would month one happen?
What would you like us to build with our own hands?
What will our first evening in our own place look like?
Who does the cooking, who does the washing up, who does the singing?
What is a tradition from your family you want to keep?
And one you would happily leave behind?
What would our wedding smell, sound and taste like?
Who cries first at that wedding?
What would our secret getaway spot be?
Which language should we learn together, and for which trip?
What will we argue about when choosing a sofa?
What would you like us to do for other people?
What does our summer look like in three years?
What dream of yours should I be guarding?
Which dream of mine do you believe in most?
What should we do on our hundredth month together?
If we ran a little business, what would it be?
What do you want our mornings to feel like?
What would we put on a wall of framed things?
How do we celebrate small wins in our house?
What is the most romantic ordinary thing you can imagine us doing?
What do you hope we laugh about at eighty?
Which photo do we take again every year?
What is the first meal in our new kitchen?`);
add('dark', `
What is the first thing you notice when I walk into a room?
Which of my photos should be illegal?
What is the best place I have ever kissed you?
What is a place where I should have kissed you?
What do you think about when you hear my voice at night?
Neck, hands or lower back: where do you melt?
Which song would you like us to be alone with?
What is the most dangerous thing I could wear to dinner?
What would our hotel room look like?
Candles, city lights or total darkness?
What did you nearly say to me the last time we were alone?
What is the longest we could behave at a formal dinner?
Which is worse: being teased or being ignored for ten minutes?
What would you write on a note slipped under my door?
What is your favourite way to be woken up by me?
Slow and sweet or fast and breathless: how does our reunion kiss go?
What compliment makes you blush every time?
Which text from me made you put your phone down for a second?
What is something small I do that is far too attractive?
If we had one night in any city, how does it end?
What do you miss about sleeping next to me?
What would you like me to whisper right now?
Which of us is the bigger tease? Evidence, please.
What would we get told off for in a museum?
What is the first thing you do when the door closes behind us?`);
const wyr = `
Would you rather teleport to me for ten minutes a day or for one weekend a month?
Would you rather have a private chef or a private driver?
Would you rather live our best day again or see one day from ten years ahead?
Would you rather always sing or always dance when you are happy?
Would you rather share one phone or one wardrobe with me?
Would you rather honeymoon in a cabin or on a train?
Would you rather know every language or play every instrument?
Would you rather get a love letter each month or breakfast in bed each Sunday?
Would you rather never queue again or never lose anything again?
Would you rather meet me as children or meet me all over again tomorrow?
Would you rather fight one goose the size of a horse or ten horses the size of geese?
Would you rather have dinner in the sky or under the sea?
Would you rather read my mind for a day or let me read yours?
Would you rather have a rewind button or a pause button?
Would you rather live above a bakery or above a jazz club?
Would you rather give up cheese or chocolate?
Would you rather always be ten minutes early or always have perfect hair?
Would you rather star in a musical or in an action film with me?
Would you rather have a tiny house by the sea or a big flat in the city?
Would you rather cook every night or clean every night?
Would you rather have no internet for a month or no music for a month?
Would you rather win a dance contest or a cooking contest as a couple?
Would you rather get matching tattoos or matching bikes?
Would you rather plan every trip or never know where we are going?
Would you rather eat the same dinner for a year or never eat the same thing twice?
Would you rather be famous together or completely unknown together?
Would you rather have a pet penguin or a pet fox?
Would you rather spend a night in a museum or in a toy shop?
Would you rather only whisper or only shout for a week?
Would you rather have breakfast in Rome or dinner in Tokyo?
Would you rather hear the truth or a beautiful story?
Would you rather be too hot or too cold on a date?
Would you rather have a huge wedding or run away with me?
Would you rather swap families for a week or swap jobs?
Would you rather forget my birthday or have me forget yours?
Would you rather be stuck in a lift or on a ski lift with me?
Would you rather have a garden or a rooftop?
Would you rather never argue or always make up brilliantly?
Would you rather see every sunrise or every sunset?
Would you rather have one long call a day or a hundred tiny messages?`;
const silly = `
If we were two kitchen objects, which ones?
You are the mayor of a town of two thousand ducks. First law?
What would our reality show be called, and who gets eliminated first?
If I were a pizza, what would be on me?
We have to escape a wedding unnoticed. What is the plan?
Invent a holiday. How is it celebrated?
What would the villain version of you do to me?
Describe me as if I were a rare animal in a documentary.
Which three objects would you put in a time machine to confuse people?
If our love had a mascot, what would it be?
We open a detective agency. What are our roles, and our first case?
What would our pet say about us behind our backs?
Write the first line of the terrible novel about us.
If you could add one ridiculous rule to our relationship, what is it?
You must replace my hands with two objects. Choose.
What would we be arrested for, in the least glamorous way?
What is my superpower, and what is its annoying limit?
If your mood were a pasta shape today, which one?
A ghost moves in with us. What do we ask it to do?
Which vegetable has the most attractive personality?
We are a band. Name, style and the reason we split up?
What would the statue of us look like, and where would it stand?
Explain how we met, but as a crime report.
If you could put one thing on every plane in the world, what?
What would be written on the label if I were a perfume?
Which emoji would be the hardest to explain to a judge?
You wake up as me tomorrow. What is the first mess you make?
What is the worst possible place for a first date?
If the moon belonged to us, what would we charge people for?
Sell me your most boring possession as if it were a diamond.
What would our couples' Olympic event be?
Which of us would survive longer on a desert island, and why is it me?`;
const mem = `
Tell me about the first time you got lost.
What is the best birthday you ever had?
Who was your first crush, and what did you do about it?
What did your bedroom look like when you were twelve?
What is the most trouble you ever got into at school?
Which toy did you love until it fell apart?
What is a family story everyone tells about you?
Which teacher changed something for you?
What was your first job, or the first money you earned?
Tell me about a summer that never really ended in your head.
What was the first album or song you were obsessed with?
Which meal did someone cook for you that you would give anything to taste again?
What is the bravest thing you did as a child?
When did you first feel grown up?
What did you want to be famous for?
Tell me about a stranger you still think about.
What is the best trip you ever took before me?
What was the worst present you ever received?
Which grandparent, aunt or uncle do you take after?
What is the funniest thing that ever happened at a family dinner?
What is a smell from your childhood home?
When were you most homesick?
Which game did you invent as a child?
What did you do on the day before you met me?
What secret place did you have?
Which film scared you far too much?
What was your proudest moment before eighteen?
What is the kindest thing a friend ever did for you?
Tell me about a day you wish you could show me.
What did you believe about love at fifteen?`;
Object.assign(CONTENT.decks, { wyr: { name: 'Would you rather', items: L(wyr) }, silly: { name: 'Very silly', items: L(silly) }, mem: { name: 'Before us', items: L(mem) } });

CONTENT.thisthat.push(...L(`
Pancakes|Croissants
Bath|Shower
Beach day|Pool day
Book first|Film first
Rooftop|Garden
Fireplace|Fairy lights
Roller coaster|Ferris wheel
Playlist|Silence
Left side of the bed|Right side of the bed
Big spoon|Little spoon
Paris|Rome
Tokyo|New York
Lisbon|Istanbul
Desert|Jungle
Camping|Hotel
Pack a week early|Pack in the taxi
Window open|Window closed
Blanket hog|Blanket donor
Spicy|Mild
Pizza|Pasta
Sushi|Tacos
Burger|Ramen
Cheese board|Dessert trolley
Ice cream|Sorbet
Dark chocolate|Milk chocolate
Popcorn|Nachos
Lemonade|Iced tea
Brunch|Midnight snack
Cook|Wash up
Follow the recipe|Improvise
Jazz club|Rock concert
Piano|Guitar
Singing in the car|Singing in the shower
Vinyl|Headphones
Comedy night|Theatre
Crime series|Cooking show
One more episode|Straight to bed
Subtitles on|Subtitles off
Front row|Back row
Cry at films|Never cry at films
Leather jacket|Long coat
Trainers|Boots
Gold|Silver
Stripes|Plain
Red|Pink
Perfume|Fresh laundry
Dressed up|Barefoot
Hat|Scarf
Tattoo|Piercing
Matching outfits|Clashing on purpose
Early bird|Night owl
Alarm once|Snooze five times
List maker|Memory truster
Inbox zero|Ten thousand unread
Call|Text
Long message|Twelve short ones
Reply at once|Reply in my head
Emoji|Full stop
Selfie|Ask a stranger
Photo album|Camera roll
Say it|Show it
Flowers|Books
Handmade gift|Perfectly chosen gift
Surprise party|Quiet dinner
Kiss on the forehead|Kiss on the hand
Long hug|Long kiss
Public affection|Secret glances
Nickname|Full name
First to say sorry|First to make a joke
Talk it out now|Sleep on it
Win the argument|Win the snack
Marry in summer|Marry in winter
Church bells|Town hall steps
Live band|DJ until dawn
Tiny wedding|Everybody we know
Cake|Tower of cheese
City break|Road trip
Map|Vibes
Museum café|Museum gift shop
Bicycle|Scooter
Ski|Snowball fight
Surf|Sunbathe
Hike|Hammock
Aquarium|Zoo
Karaoke solo|Karaoke duet
Chess|Cards
Puzzle|Video game
Team captain|Mascot
Escape room|Haunted house
Bowling|Mini golf
Teleport|Fly
Invisible|Read minds
Past|Future
Mermaid|Dragon
Pirate|Spy
Castle|Spaceship
Vampire|Werewolf
Superhero|Charming villain
Zombie plan|We are doomed
Fox|Penguin
Elephant|Dolphin
Owl|Swan
Cactus|Orchid
Old bookshop|New bakery
Candlelight|Moonlight
Rain on the window|Sun on the floor
Autumn leaves|Spring blossom
Thunderstorm|First snow
Stay in|Go out
Us in ten years|Us right now`).map(x => x.split('|')));

CONTENT.know.push(...L(`
The first thing {x} does on waking up
{x}'s go-to karaoke song
The food {x} would never share
What {x} was doing exactly one year ago, roughly
{x}'s favourite word in any language
The item of clothing {x} has worn the most
What {x} would grab first at a buffet
A smell {x} cannot stand
The subject {x} liked most at school
The subject {x} liked least at school
{x}'s dream holiday, in one sentence
The person {x} calls first with good news
What {x} does when nervous
The film {x} pretends to have seen
{x}'s favourite ice cream flavour
{x}'s favourite colour to wear
The household chore {x} avoids
What makes {x} laugh every single time
{x}'s favourite thing to do alone
The animal {x} would be
What {x} would spend a surprise thousand on
{x}'s worst cooking disaster
The superpower {x} would choose
A place {x} never wants to visit again
{x}'s favourite photo of us
The compliment {x} likes most
{x}'s favourite meal of the day
The thing {x} always loses
What {x} is secretly competitive about
{x}'s shoe size
{x}'s star sign, and whether they believe in it
The drink {x} orders at a bar
What {x} would cook to impress someone
The series {x} watched the fastest
{x}'s most played artist
What {x} collects, or used to collect
The first concert {x} went to
The question {x} hates being asked
What {x} finds romantic that others do not
{x}'s favourite smell in a kitchen
The language {x} would love to speak
What {x} does on a day with nothing to do
The bravest thing {x} has done
{x}'s favourite pizza topping
The gift {x} actually wants
What {x} thinks is overrated
What {x} thinks is underrated
{x}'s favourite place in their city
The name {x} was almost given, or would have liked
What {x} would change about their home
The moment {x} knew about us
The sport {x} would happily watch
{x}'s favourite childhood snack
What {x} says when the phone rings
How {x} takes their coffee or tea
What {x} is most looking forward to`));

CONTENT.truth.push(...L(`
What is the pettiest reason you ever stopped liking someone?
Which of my relatives scares you a little?
What is the last thing you looked up about me, or because of me?
What did you exaggerate when we first met?
What is the longest you have waited to reply to me on purpose?
Which of your exes would I have liked?
What is the most childish thing you still do?
What is the worst gift you ever pretended to love?
What have you broken and never confessed?
When did you last pretend to be asleep?
What is the strangest dream you ever had about me?
What do you do in front of the mirror when nobody is there?
Which celebrity would make you nervous at dinner?
What is a secret talent you are embarrassed by?
What is the most money you have wasted on something silly?
What is one thing you hope I never find in your room?
When did you last cry at something ridiculous?
Which of my habits did you complain about to someone else?
What is the most romantic thing you have done that I never noticed?
What rumour about you was actually true?
What is the oldest thing in your fridge?
What is a white lie you tell often?
What did you think the first time you heard my voice?
What would you be embarrassed for me to read in your messages?
How many times have you checked if I was online today?
What do you say about me when I am late?
What is a song that makes you think of someone other than me?
Which argument were you wrong about but never admitted?
What is your worst habit on the phone?
What was your most awkward kiss?
What is the last thing you did just to impress me?
What do you do when you miss me and do not say it?
What would you change about our first date?
What is the most stubborn thing you have done this year?
What do you want from me that you have only hinted at?`));
CONTENT.dare.push(...L(`
Do ten squats while telling me what you like about me.
Show me the inside of your fridge and defend every item.
Make a hat from whatever is on your desk and wear it for three rounds.
Call yourself on speaker and leave me a voicemail as a film trailer.
Say the alphabet backwards. Every mistake is a compliment for me.
Recreate your favourite photo of me, pose and all.
Do the weather forecast for our relationship this week.
Sing the last message I sent you.
Hold an ice cube until your next turn, or give up and owe me a kiss.
Give me a makeover tutorial using only objects from your kitchen.
Write a four-line poem about my nose. You have one minute.
Speak only in questions until your next turn.
Show me your best catwalk and announce the outfit.
Balance a book on your head while you tell me about your day.
Tell me a bedtime story in exactly five sentences.
Do an impression of a famous person falling in love with me.
Build a tower of six objects in thirty seconds.
Send me a selfie with the most dramatic light you can find.
Propose to me with an object that is not a ring.
Tell me you love me in four languages. Invented ones count.
Do a one-minute unboxing video of something you already own.
Text a friend one nice thing about me and show me the reply.
Eat something without using your hands.
Let me pick your ringtone for the week.
Play the drums on your table until I guess the song.
Do the slowest wink ever recorded.
Name ten things you see in green, blue or red in twenty seconds.
Describe our first kiss like a football commentator.
Put your socks on your hands and pick up a coin.
Look at me and do not smile for forty seconds while I try everything.
Fold a paper heart and keep it for our next visit.
Give your best acceptance speech for Partner of the Year.
Hum a song. If I guess it in ten seconds, I choose the next film.
Draw a moustache on yourself, real or with your finger, and stay in character.
Read a recipe out loud as if it were a love scene.`));

// Two separate word banks, so you never pick from the same words.
CONTENT.sketchBanks = [L(`
anchor
avocado
backpack
balloon animal
bathtub
beehive
birthday cake
bookshelf
bow tie
bridge
broken heart
butterfly
camel
campervan
carousel
cheese
chess
chopsticks
cinema ticket
clown
compass
crab
crown
cuckoo clock
curly hair
dentist
diving board
dragon
dreamcatcher
earring
elephant
escalator
fireworks
fishing
flamingo
fondue
fountain
garden gnome
ghost
giraffe
goodbye hug
grapes
hammock
harp
hedgehog
hiccups
honeymoon
igloo
island
jacket
jealousy
juggling
kangaroo
keyhole
kite
ladder
laundry
lipstick
lobster
long distance
magician
mailbox
mermaid
mosquito
moustache
night train
nightmare
notebook
opera
owl
pancakes
parachute
peacock
piano
pineapple
pirate
pizza slice
popcorn
pregnant penguin
proposal
raincoat
rainbow
robot
rose
sandcastle
saxophone
scarecrow
sewing machine
shooting star
skateboard
sleepwalking
slow dance
snail
spider web
strawberry
sunburn
swan
tango
tent
toothbrush
traffic light
treasure map
tulip
unicorn
video call
violin
wedding dress
whale
windmill
yoga`), L(`
accordion
alarm clock
astronaut
baguette
banana split
bat
beard
binoculars
blind date
bonfire
bowling
broomstick
bubble bath
cable car
candy floss
canoe
caterpillar
chandelier
cherry
chimney
coconut
cowboy
cuddle
cupcake
detective
disco ball
dinosaur
dolphin
doorbell
doughnut
drum kit
duck
engagement ring
eyelashes
fairy
fan
fire engine
flat tyre
fox
french fries
frog prince
glasses
goldfish
golf
grandmother
gymnast
haircut
hair dryer
helicopter
holding hands
horse riding
hot chocolate
hula hoop
iceberg
invisible man
jam
jigsaw puzzle
kebab
key ring
knight
koala
lawn mower
lemon
lightning
llama
love at first sight
mango
marathon
microphone
milkshake
mirror
motorbike
mushroom
necklace
ninja
onion tears
origami
painter
panda
paper plane
passport
pearl
photo booth
pyramid
quicksand
raccoon
rocking chair
roller skates
sauna
scissors
seagull stealing chips
shadow
shark
ski lift
snowball fight
snoring
speed boat
stethoscope
submarine
sunglasses
surfing
teddy bear
tightrope
toaster
top hat
tractor
trampoline
umbrella hat
vampire
vending machine
waffle
watermelon
zebra crossing`)];

CONTENT.ideas.push(...L(`
Five-ingredient showdown|playful|60|Five ingredients each|You each choose the other's five ingredients. One hour, one dish, no mercy.
Museum of us|creative|60|Ten objects from your room|Curate a tiny museum of your relationship. Write labels and give a guided tour.
Midnight picnic|romantic|45|A blanket and snacks|On the floor, lights off, one candle. Nothing on the menu may need a fork.
Learn to say it|curious|45|A language neither speaks|Learn ten sentences together, then order dinner in that language.
Karaoke for two|playful|60|A lyric video each|Three songs each and one duet. The neighbours are your jury.
Read me a chapter|cosy|45|One book, two copies|Take turns reading aloud. Stop at a cliffhanger so there has to be a next time.
City swap|outdoors|60|Comfortable shoes|Guide each other by phone through your own city: left, right, buy that pastry.
Terrible film festival|cosy|120|The worst film you can find|Keep a bingo card of clichés. Whoever completes it picks the next one.
Mocktail lab|dressy|45|Fruit, ice, imagination|Invent a drink named after the other. Present it like a bar in Milan.
Origami race|creative|30|Square paper|Same model, same tutorial, start on three. The ugliest crane gets a name.
Letter to our future selves|romantic|45|The Post Office here|Write one each, sealed until a date next year.
Silent disco|playful|40|Headphones|Press play at the same second, camera on, dance like nobody is on the call.
Flea-market challenge|outdoors|60|Five of your currency|Find each other the best ridiculous present, then post it.
Cloud gallery|outdoors|30|A bit of sky|Lie down and name what you see. Photograph the three best.
Baby-photo night|cosy|45|Old photos|Five each, with the stories your families tell too often.
Cook my childhood|romantic|90|A family recipe|Teach each other a dish you grew up with, and who made it.
The great blind drawing|creative|30|Pencil and paper|One describes a picture, the other draws it without seeing. Compare. Apologise.
Sunday paper|cosy|40|A newspaper each|Read the best and strangest headlines aloud over a slow coffee.
Astronomy for beginners|curious|45|A star map app|Find one constellation you can both see and make up its real story.
Fashion week|dressy|45|Your whole wardrobe|Three looks: airport, gala, end of the world.
Budget million|curious|40|A pretend million|Spend it together in forty minutes. Receipts required.
Vision board|creative|60|Magazines or a shared page|Make one for the next year of you two. Put a date on one thing.
Two-person book club|curious|60|One short story|Read it the same evening, then argue about the ending.
Neighbourhood safari|outdoors|45|A phone|Photograph every animal, real, painted or on a jumper.
Hot-seat interview|playful|30|Ten questions|One is a star, the other a journalist who has done far too much research.
Slow morning|cosy|60|Nowhere to be|Same breakfast, same playlist, no plans until noon.
Candle-making|creative|60|Wax, wick, scent|Make the same scent. Light them on the same evenings afterwards.
Build our map|romantic|45|A map|Mark every place that matters to you both, then add five for later.
Board of trade|playful|60|Cards or a board game|Best of five. The stakes: a massage, redeemable in person.
Tiny concert|dressy|60|A filmed concert|Dress as if you had front-row seats, and throw a rose at the screen.
Photo walk: only red|outdoors|45|A phone|Everything you photograph must be red. Choose the best one for your wall.
Plan our kitchen|curious|60|The decor shop here|Furnish one room together at Maison 31, then cook in the kitchens you have.
Gratitude for dessert|romantic|20|Something sweet|One spoon, one thing you are grateful for. Repeat until the bowl is empty.
Rainy-day fort, part two|cosy|90|More blankets|Improve the last fort. Add a sign, a password and a snack bar.`).map(x => { const [t, v, m, n, d] = x.split('|'); return { t, v, m: +m, n, d }; }));
CONTENT.starters.push(...L(`
Dress for each other and reveal on three
Send a photo of your plate before the first bite
Tell each other the best and worst minute of the day
Walk your characters to the same lamp post
Light a candle at the same moment
Swap one song you have never shared
Each say one thing you noticed about the other this week
Open one item from the mailbox together
Choose a dress code for the next hour
Three deep breaths, then the first silly question`));
CONTENT.desserts.push(...L(`
Approve one piece of furniture for your future home
Hold the heart together for ten seconds
Send flowers before you hang up
Tell each other one thing you will think about tomorrow
Write one line each for a letter to open next month
Do one last round of This or That
Look at each other in silence for one minute
Choose tomorrow's good-morning song
Say goodnight in a language you do not speak
Read the last window you opened out loud
Give tonight a title`));

// Words in your answers that can become pictures on the memory cards, English and French.
CONTENT.pics = L(`
🍕 pizza
🍣 sushi
🍝 pasta pâtes spaghetti
🍜 ramen noodles nouilles
🌮 taco tacos
🍔 burger
🥐 croissant croissants
🧀 cheese fromage
🍫 chocolate chocolat
🍦 ice cream glace
🎂 cake gâteau birthday anniversaire
🥞 pancake pancakes crêpe crêpes
🍓 strawberry strawberries fraise fraises
☕ coffee café espresso
🍵 tea thé
🍿 popcorn cinema cinéma film films movie movies
🌊 sea ocean mer océan wave waves vague
🏖️ beach plage sand sable
⛰️ mountain mountains montagne montagnes hike hiking
🌧️ rain rainy pluie
❄️ snow neige winter hiver
☀️ sun sunny soleil summer été
🌙 moon lune night nuit
⭐ star stars étoile étoiles
🌅 sunrise sunset coucher
🔥 fire feu
🐶 dog dogs chien puppy
🐱 cat cats chat chaton kitten
🐧 penguin pingouin manchot
🦊 fox renard
🐻 bear ours teddy
🐦 bird birds oiseau
🐟 fish poisson
🐴 horse cheval
🎵 music song songs musique chanson sing
🎸 guitar guitare
🎹 piano
💃 dance dancing danse danser
🎤 karaoke
📚 book books livre livres read reading lire
🎮 game games jeu jeux
⚽ football foot soccer
🏀 basketball basket
🚲 bike bicycle vélo
🚗 car voiture drive
🚆 train trains gare station
✈️ plane planes airport avion aéroport fly flight
🧳 suitcase valise travel voyage trip holiday vacances
🗼 paris eiffel
🏙️ city ville new york
🏠 home house maison
🛏️ bed lit sleep dormir sleeping
🛋️ sofa couch canapé
🪴 plant plants plante
🌹 rose roses flower flowers fleur fleurs
💌 letter letters lettre message messages text
📞 call calls phone téléphone appel voice voix
📸 photo photos picture camera
💋 kiss kisses kissed bisou baiser embrasser
🤗 hug hugs câlin
💍 ring wedding marry marriage mariage bague
👀 eyes eye yeux look regard
😂 laugh laughing laughed funny rire drôle joke
😭 cry cried pleurer tears
👗 dress robe
👕 shirt hoodie pull sweater
👟 shoes chaussures sneakers
🧦 socks chaussettes
🎁 gift present cadeau
🍷 wine vin
🥂 champagne toast cheers
🍽️ dinner restaurant dîner cook cooking cuisiner cuisine
🎨 art paint painting museum musée dessin
🎢 rollercoaster park parc
⛺ tent camping
🕯️ candle bougie
🌳 tree trees arbre forest forêt garden jardin
👶 baby bébé child children enfant enfants
👪 family famille parents mother mum maman mère father papa père
🎓 school école university study
💻 computer work travail job
💰 money argent rich
👻 ghost scary horror fantôme peur
🏝️ island île`).map(x => { const [e, ...w] = x.split(' '); return [e, w]; });
CONTENT.picsBase = ['💋', '💌', '🌹', '🌙', '🧳', '✈️', '☕', '🎹', '🕯️', '📸', '🍓', '⭐', '🥐', '💃', '🏠', '🍿', '🪴', '🎁'];
}

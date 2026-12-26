export function crossroads({s,a,working,f,rng,amt,opt,buy,risk,money,event}){
  // A specific choice opens a second scene. Its consequences remain available
  // if a retirement decision or a sudden market fall interrupts the story.
  const seen=id=>Boolean(s.counts[id]);
  const next=(id,...rest)=>{if(!seen(id))event(id,...rest,12)};
  const contact=['Sam','Riley','Jo','Alex','Harper','Morgan'][Math.floor(rng('name')*6)];
  const family=s.partner?'your partner':s.children.length?'your family':'a close friend';
  if(working&&!seen('coast')&&a<62){
    const pay=amt('coast',8900,17500);
    event('coast','Opportunity','Six months on the coast',`A former colleague needs someone to cover a remote posting. There’s ${money(pay)} extra after tax and a room above the harbour. You would be away from ${family} for half a year.`,
      'Extra income sometimes needs support at home. How much is the time away worth to you?',[
        opt('Pack for the coast',`+${money(pay)} · a chance to stay on`,{cash:pay,flag:'away',ties:-8,joy:6,skill:4}),
        opt('Cover two short stints',`+${money(pay*.3)} · fewer weeks away`,{cash:pay*.3,time:-3,joy:3}),
        opt('Make the introduction','Recommend someone else · build a connection',{ties:6,flag:'mentor'})
      ],1.6);
  }
  if(f.away&&working)next('return','Work','Your old room is still free','The coastal team remembers your work. Their manager offers a permanent role with travel home twice a year. Your old workmates are looking for a local supervisor too.',
    'The local role pays less, but being near home may have value that the salary figure misses.',[
      opt('Take the coastal roster','+18% salary · less time with family',{mult:1.18,time:-9,ties:-6,joy:3}),
      opt('Supervise the local team','+6% salary · work closer to home',{mult:1.06,time:-3,ties:7,role:'Supervisor'}),
      opt('Ask for a four-day role','−12% salary · a day a week back',{mult:.88,time:13,health:4})
    ]);
  if(working&&a<=60&&!seen('automation'))event('automation','Technology','A machine does half the job',`A new system at work can handle some of your tasks. ${contact} is recruiting for the team that will run it. Nobody knows how many jobs will be left.`,
    'A company can become more productive at the same time as some of its workers lose income.',[
      opt('Train in the new system','Lose weekends now · a new role may open',{skill:10,time:-7,flag:'operator'}),
      opt('Stay with the existing team','Keep your free time · risk a pay cut',{time:3,after:[2,risk(.52,
        {mult:.78,flag:'displaced',note:'The old team is downsized. Your salary falls 22%.'},
        {mult:1.05,note:'The old team stays open. You receive a 5% pay rise.'})]}),
      opt('Change employers','Take a smaller salary to leave early',{mult:.96,mood:5,skill:2,role:'Service coordinator'})
    ],1.4);
  if(working&&f.operator)next('lead','Career','The new system goes live','Your colleagues gather around your workstation when something goes wrong. Management offers you a choice of roles.',
    'Your training widened the range of jobs you can take. The highest salary also has the longest hours.',[
      opt('Manage the rollout','+$15,000/yr · on call on weekends',{salary:15000,time:-6,role:'Operations lead'}),
      opt('Train the next recruits','+$7,000/yr · get your weekends back',{salary:7000,time:7,role:'Workplace trainer',flag:'mentor'}),
      opt('Stay on the tools','Keep your hands-on role · evenings free',{time:9,mood:4})
    ]);
  if(working&&f.displaced)next('reskill','Career','A place on the retraining scheme','A training scheme for displaced workers offers a stipend. A former workmate also knows a local business that needs help immediately.',
    'An income hit today can make a longer training course harder to fund, even if its eventual pay is higher.',[
      opt('Take the stipend','+$1,500 now · +18% salary in two years',{cash:1500,skill:8,time:-6,after:[2,{mult:1.18,time:6,note:'The retraining programme finishes. Your salary rises 18%.'}]}),
      opt('Take the local job','+9% salary immediately',{mult:1.09,time:-3})
    ]);
  if(a<65&&!seen('project'))event('project','Side project','An idea at the kitchen table',`${contact} wants to run a weekend stall at the ${s.town} markets. You can take orders before buying stock, or make a batch in advance and try to sell out.`,
    'An advance order reduces the amount of cash at risk. Making stock in bulk gives you more to sell if demand is strong.',[
      buy(1800,'Make a full batch','60% chance of $3,800 revenue next year',{time:-3,after:[1,risk(.6,
        {cash:3800,flag:'stall',note:'The stall sells out. You receive $3,800 and a shop asks to meet.'},
        {cash:500,flag:'stock',note:'Rain empties the market. You sell $500 of stock and have boxes left over.'})]}),
      opt('Take orders first','Net $450 from pre-orders · no unsold stock',{cash:450,skill:5,time:-3,flag:'stall'}),
      opt('Help with the signs','No money at risk · spend time with a friend',{ties:6,joy:2})
    ],1.3);
  if(f.stall&&!s.retired)next('store','Small business','A shelf in the corner shop','The owner at the local shops wants to stock your weekend products. A full range will take regular work. A limited run could fit around your job.',
    'The business offer changes both your time commitments and your exposure to uncertain profits.',[
      buy(3900,'Launch a regular range','Become an owner · variable annual results',{business:true,time:-9,skill:6}),
      opt('Make a limited batch','Earn $1,200 after costs',{cash:1200,joy:4}),
      opt('Hand over the recipe','One-off $2,500 · no future work',{cash:2500,time:3})
    ]);
  if(f.stock)next('excess','Small business','Boxes under the bed','A clearance buyer offers $350 for the unsold stock. You could give it to the local club or spend weekends trying to sell it individually.',
    'The original bill is already paid. The choice now depends on what each option offers from today.',[
      opt('Take the clearance offer','Receive $350 today',{cash:350,mood:3}),
      opt('Sell it yourself','60% chance of $1,100 · lose weekends',{time:-5,after:[1,risk(.6,{cash:1100,note:'Individual sales bring in $1,100.'},{note:'The remaining stock never sells.'})]}),
      opt('Donate the stock','Free up the spare room · thank the club',{ties:7,joy:4})
    ]);
  if(!seen('injury')&&working)event('injury','Unexpected leave','Six weeks off your feet','An injury puts you out of action. Your leave will cover the first fortnight. You still need a plan for the next four weeks.',
    'A cash reserve can buy flexibility when income and health change together.',[
      opt('Use unpaid leave',`Lose ${money(s.salary*.055)} take-home pay · rest`,{cash:-s.salary*.055,health:4,mood:-3}),
      opt('Take a desk placement','Keep your pay · learn a new role',{skill:5,health:-4,flag:'desk'}),
      opt('Share the load at home','Lose two weeks of pay · accept help',{cash:-s.salary*.025,health:1,ties:4})
    ]);
  if(f.desk&&working)next('deskjob','Career','A desk with your name on it','The placement team asks you to stay permanently. It pays less than your previous role, but you could work from home twice a week.',
    'Some benefits arrive as reduced travel costs or more time instead of wages.',[
      opt('Move to the desk role','−4% pay · reduce regular travel costs',{mult:.96,basics:-Math.min(s.basics*.1,1700),role:'Office coordinator',time:8}),
      opt('Return to your old team','Keep your pay · work with familiar faces',{ties:5,mood:3})
    ]);
  if(s.home&&!seen('studio'))event('studio','Housing','The unused garage','A neighbour asks if you would rent out the garage as a small studio. A contractor can make it usable. There is no guarantee the neighbour will stay.',
    'A renovation can create a new income stream, but the upfront cost is certain and demand can change.',[
      buy(9800,'Convert the garage','80% chance of a tenant in one year',{after:[1,risk(.8,
        {flag:'tenant',cash:4100,note:'The studio is occupied. The first year nets $4,100.'},
        {flag:'vacant',note:'The tenant moves away before opening day. The studio stands empty.'})]}),
      opt('Rent it for storage','One year brings in $1,300 net',{cash:1300}),
      opt('Keep a space to make things','Free weekends at home',{joy:6,time:3})
    ],1.5);
  if(s.home&&(f.tenant||f.vacant))next('studio2','Housing',f.tenant?'The lease comes up for renewal':'A quiet studio',
    f.tenant?'The studio tenant wants another year. A community group offers a smaller amount for a longer booking.':'A community group wants your empty studio for a year. An agent says they might find a tenant who pays more.',
    'A smaller, more certain payment can be preferable if a missed payment would put your own bills at risk.',[
      opt('Offer it on the open market','55% chance of $6,000 next year',{after:[1,risk(.55,{cash:6000,note:'A full-price booking nets $6,000.'},{note:'The studio attracts no bookings this year.'})]}),
      opt('Book the community group','Receive $2,800 upfront',{cash:2800,ties:4}),
      opt('Use it yourself','Make time for a long-delayed project',{joy:8,skill:4})
    ]);
  if(s.fund>7000&&!seen('crowd'))event('crowd','Investing','Your club needs a backer',`A sports club in ${s.town} is putting together a café. Members can buy a $4,000 stake. The pitch sounds exciting. Nobody has shown you a budget.`,
    'Knowing the people involved can make a concentrated investment feel safer than it is. Looking at the numbers takes time.',[
      buy(4000,'Back the club immediately','40% chance of $9,000 back in three years',{after:[3,risk(.4,
        {cash:9000,flag:'cafeWin',note:'The café is acquired. Your stake returns $9,000 in cash.'},
        {flag:'cafeLoss',note:'The café closes. Your original $4,000 is lost.'})]}),
      opt('Ask to see the books','Delay the choice · inspect the costs',{flag:'books',skill:5,time:-2}),
      opt('Cheer from the sidelines','Stay invested elsewhere',{ties:2})
    ],1.3);
  if(f.books)next('figures','Investing','The missing rent bill','The café budget assumed free space. The council has just set a rent, leaving very little profit. The club asks whether you would still like a stake.',
    'A forecast can hinge on one assumption. Seeing what was left out can change how attractive a price looks.',[
      opt('Help renegotiate the lease','Give time instead of capital',{ties:7,time:-4,skill:4}),
      buy(2000,'Buy a smaller stake','30% chance of $6,000 in three years',{after:[3,risk(.3,{cash:6000,note:'The smaller café stake pays $6,000.'},{note:'The café closes without a payout.'})]}),
      opt('Pass on the offer','Keep your capital available',{mood:2})
    ]);
  if(f.cafeWin||f.cafeLoss)next('rematch','Behaviour',f.cafeWin?'A second lucky break?':'A chance to win it back?',
    `After the café ${f.cafeWin?'paid out':'collapsed'}, another club asks for funding. It is a separate project. Its cash flows have nothing to do with the first café.`,
    'The previous outcome does not change this project’s odds. Notice if winning or losing made you want to put more at risk.',[
      buy(3000,'Back the new project','40% chance of $7,000 in two years',{after:[2,risk(.4,{cash:7000,note:'The second project pays out $7,000.'},{note:'The second project closes without a payout.'})]}),
      opt('Ask an independent reviewer','Spend time investigating the business',{time:-2,skill:6}),
      opt('Keep your present investments','Leave the project to other members',{mood:2})
    ]);


  if(!seen('bequest')&&a<=68){
    const gift=amt('gift',15000,45000);
    event('bequest','Windfall','A decision by Friday',`A solicitor transfers ${money(gift)} from an aunt’s estate. ${contact} says to invest it today. A second friend would split it into two equal deposits a year apart.`,
      'Investing earlier means more time exposed to gains and losses. Staging the purchases leaves half in cash, where a surprise expense could use it up.',[
        opt('Invest everything today',`${money(gift)} enters your current mix`,{fund:gift,flag:'lump'}),
        opt('Invest half at a time',`Invest ${money(gift/2)} now · try again next year`,{cash:gift/2,fund:gift/2,flag:'staged',after:[1,{stage:gift/2}]}),
        opt('Keep it in the bank',`+${money(gift)} in accessible cash`,{cash:gift,flag:'wait'}),
        opt('Give some away',`Share ${money(gift*.2)} · invest the rest`,{fund:gift*.8,joy:7,ties:8})
      ],2.3);
  }
  if(f.lump||f.staged||f.wait)next('lookback','Investing','What would your aunt have seen?',
    `Your aunt’s birthday comes around. You ${f.lump?'invested the inheritance in one go':f.wait?'kept the inheritance in cash':'split the inheritance into two instalments'}. The latest year saw shares ${s.world.eq<0?'fall':'rise'} ${Math.abs(s.world.eq*100).toFixed(1)}% after inflation. Do you change your approach?`,
    'The outcome you saw was one possible path. Use the journal to replay the inheritance choice and see what changes when the market path stays fixed.',[
      opt('Set an automatic rule','Invest 80% of future spare income',{save:80,skill:4}),
      opt('Keep a larger buffer','Keep 70% of future spare income in cash',{save:30,mood:4}),
      opt('Carry on as planned','No change to investments or saving',{skill:2})
    ]);
  if(s.cash>=5000&&s.debt<1000&&a<60&&!seen('borrow'))event('borrow','Investing','An offer to borrow',`The bank offers $10,000 at 10% a year after inflation. You could invest borrowed money on top of your own. If markets fall, the bank will still want its money back.`,
    'Borrowing magnifies exposure. The interest bill is due even in a bad year. Spare cash repays personal debt first in this game.',[
      opt('Invest the borrowed money','+$10,000 invested · +$10,000 debt',{fund:10000,debt:10000,mood:-4,flag:'borrowed'}),
      opt('Use your own money','Move $5,000 of cash into investments',{invest:5000}),
      opt('Turn the offer down','No change in debt or exposure',{mood:3})
    ],1.3);
  if(f.borrowed)next('loanreview','Investing','The first statement after borrowing',`You borrowed to invest. Your personal debt is now ${money(s.debt)} after interest and automatic repayments. How do you feel about your portfolio after living with that decision?`,
    'A loan can feel easy to manage while pay is steady. Check whether you had to spend emergency savings or sell investments to pay bills.',[
      opt('Reduce the risk','Switch both accounts to a defensive mix',{plan:'cautious',mood:4}),
      opt('Keep the strategy','Leave both accounts unchanged',{skill:3}),
      opt('Take some money out','Sell 20% of the outside portfolio to cash',{sell:.2,mood:3})
    ]);
  if(s.retired&&!seen('bucket'))event('bucket','Retirement','The next twelve months','Your pay no longer arrives each fortnight. A neighbour keeps a year’s expenses in the bank to avoid selling shares unexpectedly. You have to decide which account will fund your next bills.',
    'Cash can help fund expenses in a downturn. It also has less opportunity to grow if markets do well. The game draws from cash before invested funds.',[
      opt('Sell some investments',`Move ${money(s.fund*.25)} outside super to cash`,{sell:.25,mood:3},s.fund<100?'No outside portfolio':''),
      opt('Lower the share allocation','Switch both accounts to a defensive mix',{plan:'cautious',mood:4}),
      opt('Keep the current mix','Keep your current withdrawal order',{skill:2})
    ],2);
  if(s.retired&&a<78&&!seen('consult'))event('consult','Retirement','They miss you at work','The person who took your job needs a hand. They offer a short consulting project. Your calendar is finally your own and a family visit is coming up.',
    'Occasional after-tax earnings can reduce the need to sell investments early in retirement.',[
      opt('Work the full contract','+$8,500 net · less time this year',{cash:8500,time:-12,after:[1,{time:12,flag:'consulted',note:'You finish the project and get your time back.'}]}),
      opt('Offer a few afternoons','+$2,100 net · time to see family',{cash:2100,time:-3,ties:3,after:[1,{time:3}]}),
      opt('Make the family visit','Keep the calendar free',{ties:9,joy:5})
    ],1.5);
  if(f.consulted)next('legacy','Retirement','A letter from your successor','The person you trained wants to set up a scholarship for young workers. They ask if you would consider becoming a mentor or a donor.',
    'A legacy can include skills passed on while you are alive. Donating also reduces the savings available for your own care.',[
      opt('Mentor a young worker','Commit regular time · share your experience',{skill:4,ties:9,time:-5}),
      buy(3500,'Fund the scholarship','Make a one-off gift',{joy:10,ties:6}),
      opt('Write up your lessons','Share a guide for free',{skill:3,joy:4})
    ]);
  if(a>72&&!seen('support'))event('support','Later life','The volunteer driver is leaving','You rely on a volunteer to get to your usual social group. They are moving away next month. The group wants to know if you can keep coming.',
    'A small regular cost can sustain a social connection. Stopping it frees money for other needs.',[
      opt('Use a weekly driver','+$1,250/yr travel costs · keep your routine',{basics:1250,mood:5,ties:6}),
      opt('Set up a neighbourhood lift pool','Give time to coordination · meet neighbours',{time:-4,ties:9,flag:'lifts'}),
      opt('Attend online','Save travel time · less company in person',{time:4,ties:-3,skill:3})
    ],2);
  if(f.lifts)next('group','Later life','A spare seat on the bus','Your lift pool is now big enough for a community minibus. The council can cover most of the costs if someone takes on the paperwork.',
    'Time, relationships and cash can substitute for each other when a community shares costs.',[
      opt('Coordinate the grant','Ongoing commitment · help your neighbours',{time:-6,skill:4,ties:8}),
      buy(900,'Pay for admin support','One-off cost · free up your time',{time:5,ties:6}),
      opt('Stay with the lift pool','Keep the arrangement you know',{mood:3})
    ]);
  if(a>=75&&!seen('keepsakes'))event('keepsakes','Legacy','The things in the top drawer','You find family letters and an old watch in a drawer. A collector offers $900 for the watch. Someone in the family would like it as a keepsake.',
    'Financial statements cannot capture what an object or story means to another person.',[
      opt('Sell the watch','+$900 cash',{cash:900}),
      opt('Pass it on now','Keep it in the family',{ties:8,joy:6}),
      opt('Record its story first','Spend time saving a memory',{time:-2,joy:9,skill:3})
    ],1.4);
}

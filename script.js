(function(){
  var KEY='lab-peer-exchange-v1';
  var $=function(s){return document.querySelector(s);};
  var $$=function(s){return [].slice.call(document.querySelectorAll(s));};

  var lanes={
    iti:{eg:'Example task: a weekly consumables summary for your workshop, using a made-up stock sheet.',
      ph:{task:'Weekly consumables summary',partnerTask:'Tool checkout log',
        stuck:'The instructions said “check the minimum level” but did not say which sheet held it, so I had to guess',
        matched:'Mostly — the table had an extra column that was not asked for',
        good:'The rules line was clear about what not to guess',
        gap:'The stop rule never says what to do if a count does not match',
        suggestion:'Add: stop and flag to the instructor if any item count cannot be verified against the stock sheet',
        myGoal:'Make a weekly consumables summary table from the stock sheet',
        theirGoal:'Log every tool checkout and return for the week',
        diff:'Their checkpoint comes earlier because a missed tool is costlier than a late summary',
        change:'Add a line to the stop rule: if a count cannot be matched to the stock sheet, stop and flag it',
        limits:'Cannot decide what to reorder. That stays with the instructor.'}},
    college:{eg:'Example task: a weekly summary of science club activities, using made-up practice notes.',
      ph:{task:'Weekly club activity summary',partnerTask:'Attendance tracker',
        stuck:'The format said “table” but not which columns came first, so I guessed the order',
        matched:'Close — I used dashes for missing dates, they expected “Missing”',
        good:'The goal line was short and specific',
        gap:'No example input was given, so I was not sure what “done” looked like',
        suggestion:'Add one labelled example row to the output format so the layout is unambiguous',
        myGoal:'Make a short weekly summary of club activities from the notes',
        theirGoal:'Track who attended each club session this week',
        diff:'Their method checks earlier because a wrong attendance record affects individual members directly',
        change:'Add a labelled example row under the output format so the column order is fixed, not guessed',
        limits:'Cannot decide which events to hold. That stays with the club coordinator.'}}
  };

  var data={};
  try{data=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){data={};}
  data.lane=data.lane||'iti';

  var savedEl=$('#saved'),st;
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(data));savedEl.textContent='Saved on this device';}
    catch(e){savedEl.textContent='Could not save on this device. Download your record before closing.';}
    clearTimeout(st);st=setTimeout(function(){savedEl.textContent='';},2000);
    evidence();
  }

  /* lane */
  function setLane(l){
    data.lane=l;
    $$('[data-lane]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lane===l);});
    $('#laneEg').textContent=lanes[l].eg;
    $$('[data-ph]').forEach(function(el){var v=lanes[l].ph[el.dataset.ph];if(!v)return;
      el.placeholder=el.tagName==='TEXTAREA'&&v.indexOf('\n')>-1?'Example:\n'+v:'Example: '+v;});
  }
  $$('[data-lane]').forEach(function(b){b.addEventListener('click',function(){setLane(b.dataset.lane);save();});});

  /* fields */
  $$('[data-k]').forEach(function(el){
    var k=el.dataset.k,v=data[k];
    if(el.type==='checkbox')el.checked=!!v;
    else if(el.type==='radio')el.checked=(v===el.value);
    else if(v!=null)el.value=v;
    el.addEventListener(el.type==='checkbox'||el.type==='radio'?'change':'input',function(){
      if(el.type==='checkbox')data[k]=el.checked;
      else if(el.type==='radio'){if(el.checked)data[k]=el.value;}
      else data[k]=el.value;
      save();
    });
  });

  /* evidence */
  var ev=[
    {t:'Exchange record: partner’s name and task, records swapped both ways',ok:function(){return data.partnerName&&data.partnerTask&&data.sw1&&data.sw2&&data.sw3;}},
    {t:'Partner-run notes: result and exactly where it got stuck',ok:function(){return data.runRes&&data.stuck;}},
    {t:'Feedback given: one strength, one gap and one concrete suggestion',ok:function(){return data.good&&data.gap&&data.suggestion;}},
    {t:'Comparison notes: at least one real difference named',ok:function(){return data.diff&&(data.myGoal||data.myCheck);}},
    {t:'Revised method: the change, owner, date and version',ok:function(){return data.change&&data.owner&&data.mdate&&data.ver;}}
  ];
  function evidence(){
    var ul=$('#evList'),n=0;ul.innerHTML='';
    ev.forEach(function(e){var ok=!!e.ok();if(ok)n++;
      var li=document.createElement('li');li.innerHTML='<span class="st'+(ok?' done':'')+'">'+(ok?'Done':'To do')+'</span><span></span>';
      li.children[1].textContent=e.t;ul.appendChild(li);});
    var tl=$('#evTally');
    if(n===5){tl.textContent='All 5 ready. Download your exchange record and submit it.';tl.className='tally ok';}
    else{tl.textContent=n+' of 5 ready';tl.className='tally';}
    var pf=$('#progressFill');if(pf)pf.style.width=(n/5*100)+'%';
  }

  /* download */
  $('#dlBtn').addEventListener('click',function(){
    var d=data,L=[];function line(a,b){L.push(a+': '+(b||'-'));}
    L.push('PEER EXCHANGE: BUILD THE METHOD | AAI-E-MC4-S01-LAB03');
    line('Group',d.lane==='iti'?'ITI trade':'College first year');line('My task',d.task);line('Saved',new Date().toLocaleString());L.push('');
    L.push('1. SWAP');line('Partner',d.partnerName);line('Partner’s task',d.partnerTask);L.push('');
    L.push('2. RUNNING THEIR METHOD');line('Result',d.runRes);line('Where it got stuck',d.stuck);line('Output matched their format',d.matched);L.push('');
    L.push('3. FEEDBACK GIVEN');line('Worked well',d.good);line('Unclear or missing',d.gap);line('Suggestion',d.suggestion);line('From',d.fbInitials);L.push('');
    L.push('4. COMPARISON');line('My goal',d.myGoal);line('Their goal',d.theirGoal);line('My checkpoint',d.myCheck);line('Their checkpoint',d.theirCheck);line('My limits',d.myLimits);line('Their limits',d.theirLimits);line('Biggest difference',d.diff);L.push('');
    L.push('5. REVISED METHOD');line('Change made',d.change);line('Method name',d.mname);line('Owner',d.owner);line('Date',d.mdate);line('Version',d.ver);line('Known limits',d.limits);L.push('');
    L.push('6. REFLECTION');line('What running their method taught me',d.r1);line('What I will check next time',d.r2);
    var blob=new Blob([L.join('\n')],{type:'text/plain'}),a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='lab03-peer-exchange-record.txt';document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
  });
  $('#printBtn').addEventListener('click',function(){window.print();});
  $('#clearBtn').addEventListener('click',function(){
    if(!confirm('Clear everything on this page?'))return;
    try{localStorage.removeItem(KEY);}catch(e){}location.reload();
  });

  /* rubric */
  var crit=[
    {n:'Exchange & run',l:['No exchange, or one side explained the method out loud.','The swap happened, but the run notes are vague about where it broke.','Both sides ran from writing alone, and the run notes name exactly where it broke.','All of that, plus the stop rule is checked against what actually happened.']},
    {n:'Feedback quality',l:['Feedback is missing or only says it was “good” or “fine”.','Feedback names one point, but it is general, not specific.','Feedback names a real strength, a real gap, and one concrete suggestion.','The suggestion is specific enough that the partner could apply it directly.']},
    {n:'Comparison',l:['No comparison is written.','Both methods are described, but no real difference is named.','A real difference is named, with a reason for why it happened.','The reason connects to where a mistake would cost the most in each task.']},
    {n:'Revision',l:['No change is recorded, or owner, date or version is missing.','A change is written, but it does not come from the feedback received.','The change clearly answers the feedback received, with owner, date and version.','The known limits are also updated to match the new version.']},
    {n:'Reflection',l:['Reflection is missing or one word.','Reflection is written, but stays general.','Reflection names something specific learned from running someone else’s method.','It also names a concrete check to use next time, based on this exchange.']}
  ];
  var lv=['1 Not demonstrated','2 Emerging','3 Meets standard','4 Secure transfer'],rr=$('#rubricRows');
  crit.forEach(function(c,i){
    var w=document.createElement('div');w.className='crit';
    var b=document.createElement('button');b.type='button';b.textContent=c.n;b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','lv'+i);
    var box=document.createElement('div');box.className='lv';box.id='lv'+i;box.hidden=true;
    c.l.forEach(function(t,j){var d=document.createElement('div');if(j===2)d.className='meets';d.innerHTML='<b>'+lv[j]+'</b>';d.appendChild(document.createTextNode(t));box.appendChild(d);});
    b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!o);box.hidden=o;});
    w.appendChild(b);w.appendChild(box);rr.appendChild(w);
  });

  setLane(data.lane);evidence();

  /* ---- slide deck: cover + Back / Next paging ---- */
  var cover=$('#cover'),deck=$('#deck'),deckFoot=$('#deckFoot');
  var pages=$$('#deck > .page');
  var backBtn=$('#backBtn'),nextBtn=$('#nextBtn'),deckCount=$('#deckCount'),deckFill=$('#deckFill');
  var cur=0;

  function showPage(i){
    cur=Math.max(0,Math.min(pages.length-1,i));
    pages.forEach(function(p,idx){p.hidden=idx!==cur;});
    backBtn.disabled=cur===0;
    var last=cur===pages.length-1;
    nextBtn.hidden=last;
    deckCount.textContent=(cur+1)+' / '+pages.length;
    deckFill.style.width=((cur+1)/pages.length*100)+'%';
    window.scrollTo(0,0);
  }

  function openDeck(i){
    cover.hidden=true;deck.hidden=false;deckFoot.hidden=false;
    showPage(i);
  }

  $('#startBtn').addEventListener('click',function(){openDeck(0);});
  backBtn.addEventListener('click',function(){showPage(cur-1);});
  nextBtn.addEventListener('click',function(){showPage(cur+1);});
  $$('[data-goto]').forEach(function(b){
    b.addEventListener('click',function(){openDeck(parseInt(b.dataset.goto,10));});
  });
  var restartBtn=$('#restartBtn');
  if(restartBtn)restartBtn.addEventListener('click',function(){
    deck.hidden=true;deckFoot.hidden=true;cover.hidden=false;window.scrollTo(0,0);
  });
})();

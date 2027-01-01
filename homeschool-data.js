/* These Little Ones Homeschool — assessment question bank, lessons, scoring and records (no server needed) */
(function(){
"use strict";
const GRADES=['Kindergarten','Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Grade 8','Grade 9','Grade 10','Grade 11','Grade 12'];
const FORMS=7, WAIT_DAYS=7;
// each question: [question, correct answer, wrong, wrong, wrong, skill]
const MATH0=[
 [['What number comes right after 7?','8','6','9','10','counting in order'],
  ['3 + 2 = ?','5','4','6','1','adding small numbers'],
  ['Which number is the biggest?','9','4','6','2','comparing numbers']],
 [['8 + 7 = ?','15','14','16','13','addition facts to 20'],
  ['14 − 6 = ?','8','7','9','6','subtraction facts to 20'],
  ['Which number has 3 tens and 5 ones?','35','53','8','305','tens and ones']],
 [['46 + 37 = ?','83','73','713','81','adding with regrouping'],
  ['82 − 45 = ?','37','47','43','33','subtracting with regrouping'],
  ['A quarter, a dime, and a nickel together are how many cents?','40 cents','35 cents','45 cents','30 cents','counting money']],
 [['7 × 8 = ?','56','54','48','64','multiplication facts'],
  ['63 ÷ 9 = ?','7','6','8','9','division facts'],
  ['Which fraction is equal to 1/2?','3/6','2/3','1/4','3/5','equal fractions']],
 [['34 × 12 = ?','408','398','102','68','multiplying by two digits'],
  ['3/8 + 2/8 = ?','5/8','5/16','6/8','1/8','adding fractions with the same denominator'],
  ['A rectangle is 9 units long and 6 units wide. What is its area?','54 square units','30 square units','15 square units','45 square units','area of a rectangle']],
 [['2/3 + 1/4 = ?','11/12','3/7','3/12','5/6','adding fractions with different denominators'],
  ['3.6 × 0.5 = ?','1.8','18','0.18','4.1','multiplying decimals'],
  ['A box is 4 units long, 3 units wide, and 5 units high. What is its volume?','60 cubic units','12 cubic units','35 cubic units','47 cubic units','volume of a box']],
 [['3 pencils cost $0.75. At the same price, how much do 8 pencils cost?','$2.00','$1.75','$2.25','$6.00','ratios and unit price'],
  ['3/4 ÷ 1/8 = ?','6','3/32','4','3/2','dividing fractions'],
  ['What is 25% of 80?','20','25','32','2','percent of a number']],
 [['−8 + 5 − (−6) = ?','3','−9','−3','19','adding and subtracting negative numbers'],
  ['Solve for x:  3x − 7 = 20','x = 9','x = 13/3','x = 27','x = 6','two-step equations'],
  ['A $40 shirt is on sale for 15% off. What is the sale price?','$34','$25','$36','$6','percent discount']],
 [['What is the slope of the line through (1, 2) and (4, 11)?','3','9','1/3','13/5','slope of a line'],
  ['A right triangle has legs of 6 and 8. How long is the hypotenuse?','10','14','100','48','the Pythagorean theorem'],
  ['2³ × 2⁴ = ?','128','4096','14','49','laws of exponents']],
 [['Solve the system:  x + y = 10  and  x − y = 4','x = 7, y = 3','x = 6, y = 4','x = 3, y = 7','x = 8, y = 2','systems of equations'],
  ['Factor:  x² + 5x + 6','(x + 2)(x + 3)','(x + 1)(x + 6)','(x − 2)(x − 3)','(x + 5)(x + 1)','factoring quadratics'],
  ['Solve:  2(x − 3) > 8','x > 7','x > 5.5','x < 7','x > 1','solving inequalities']],
 [['What is the sum of the interior angles of a hexagon (six sides)?','720°','360°','540°','1080°','angles of polygons'],
  ['What is the area of a circle with radius 5?','25π','10π','5π','100π','area of a circle'],
  ['Two triangles are similar. The first has sides 3, 4, and 5. The shortest side of the second is 9. How long is its longest side?','15','11','12','45','similar triangles']],
 [['Solve:  x² − 4x − 5 = 0','x = 5 or x = −1','x = −5 or x = 1','x = 4 or x = 5','x = 1 or x = 5','solving quadratic equations'],
  ['log₂ 32 = ?','5','16','6','4','logarithms'],
  ['If f(x) = 2x + 1 and g(x) = x², what is f(g(3))?','19','49','13','18','composition of functions']],
 [['sin 30° = ?','1/2','√3/2','1','√2/2','trigonometric values'],
  ['What is the limit of (x² − 4)/(x − 2) as x approaches 2?','4','0','2','It does not exist','limits'],
  ['What is the sum of the first 20 terms of the sequence 3, 7, 11, 15, …?','820','79','1640','800','arithmetic series']]
];

/* ---- mathematics for assessments 2 to 7: the same skills with new numbers, made the same way every time ---- */
function rng(seed){ let a=seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const neg=n=>n<0?'−'+(-n):String(n);
const money=c=>'$'+(c/100).toFixed(2);
const sup=n=>String(n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const sub=n=>String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
function N(q,ans,wrongs,skill,fmt,allowNeg){ // numeric answers: keep the four choices different
  fmt=fmt||String; const used=[ans]; const w=wrongs.map(x=>{ x=Math.round(x*1000)/1000; let guard=0;
    while((used.indexOf(x)>=0||(!allowNeg&&x<0))&&guard++<50) x=(x<0?ans+1:x+1); used.push(x); return x; });
  return [q,fmt(ans),fmt(w[0]),fmt(w[1]),fmt(w[2]),skill];
}
const SK=MATH0.map(g=>g.map(q=>q[5]));
const T_FRAC=[['1/2 + 1/3','5/6','2/5','2/6','3/4'],['3/4 + 1/6','11/12','4/10','4/24','5/6'],['1/2 + 2/5','9/10','3/7','3/10','4/5'],['1/3 + 1/4','7/12','2/7','2/12','5/12'],['3/5 + 1/4','17/20','4/9','4/20','3/4'],['1/2 + 3/8','7/8','4/10','4/16','5/8']];
const T_DIV=[['2/3 ÷ 1/6','4','1/9','2','3'],['1/2 ÷ 1/8','4','1/16','2','8'],['3/5 ÷ 1/10','6','3/50','3','5'],['5/6 ÷ 1/12','10','5/72','5','12'],['3/4 ÷ 1/4','3','3/16','1','4'],['2/5 ÷ 1/15','6','2/75','3','5']];
const T_PYTH=[[5,12,13],[8,15,17],[9,12,15],[12,16,20],[7,24,25],[10,24,26]];
const T_POLY=[[5,'pentagon (five sides)'],[8,'octagon (eight sides)'],[7,'heptagon (seven sides)'],[10,'decagon (ten sides)'],[9,'nonagon (nine sides)'],[12,'dodecagon (twelve sides)']];
const T_RAD=[3,4,6,7,8,9];
const T_SIM=[[5,12,13,2],[6,8,10,3],[8,15,17,2],[3,4,5,4],[5,12,13,3],[6,8,10,2]];
const T_LOG=[[2,64,6],[3,81,4],[5,125,3],[2,16,4],[3,27,3],[10,1000,3]];
const T_TRIG=[['cos 60°','1/2','√3/2','1','√2/2'],['sin 45°','√2/2','1/2','√3/2','1'],['cos 30°','√3/2','1/2','√2/2','1'],['tan 45°','1','√2/2','√3','1/2'],['sin 60°','√3/2','1/2','√2/2','√3'],['sin 90°','1','0','1/2','√2/2']];
const T_LIM=[3,5,4,6,7,1];
function gen(g,s,f,R){
  const ri=(a,b)=>a+Math.floor(R()*(b-a+1)), pick=a=>a[Math.floor(R()*a.length)], k=SK[g][s], t=f-1;
  switch(g*10+s){
  case 0:{ const n=ri(3,18); return N('What number comes right after '+n+'?',n+1,[n-1,n+2,n+3],k); }
  case 1:{ const a=ri(1,5),b=ri(1,4); return N(a+' + '+b+' = ?',a+b,[a+b-1,a+b+1,a+b+2],k); }
  case 2:{ const set=[]; while(set.length<4){ const n=ri(1,20); if(set.indexOf(n)<0) set.push(n); } set.sort((x,y)=>y-x); return ['Which number is the biggest?',String(set[0]),String(set[1]),String(set[2]),String(set[3]),k]; }
  case 10:{ const a=ri(6,9),b=ri(5,9); return N(a+' + '+b+' = ?',a+b,[a+b-1,a+b+1,a+b-2],k); }
  case 11:{ const b=ri(4,9),a=b+ri(3,9); return N(a+' − '+b+' = ?',a-b,[a-b-1,a-b+1,a-b+2],k); }
  case 12:{ const T=ri(2,9); let o=ri(1,9); if(o===T) o=o%9+1; return N('Which number has '+T+' tens and '+o+' ones?',10*T+o,[10*o+T,T+o,100*T+o],k); }
  case 20:{ const a=10*ri(2,5)+ri(5,9),b=10*ri(1,3)+ri(5,9); return N(a+' + '+b+' = ?',a+b,[a+b-10,a+b-2,a+b+10],k); }
  case 21:{ const a=10*ri(6,9)+ri(0,4),b=10*ri(1,4)+ri(5,9); return N(a+' − '+b+' = ?',a-b,[a-b+10,a-b-10,a-b+2],k); }
  case 22:{ const q=ri(1,2),d=ri(1,3),n=ri(1,3),pl=(c,w)=>c+' '+w+(c>1?'s':''); const v=25*q+10*d+5*n;
    return N(pl(q,'quarter')+', '+pl(d,'dime')+', and '+pl(n,'nickel')+' together are how many cents?',v,[v-5,v+5,v+10],k,x=>x+' cents'); }
  case 30:{ const a=ri(6,9),b=ri(6,9); return N(a+' × '+b+' = ?',a*b,[a*b-a,a*b+b,a*b-1],k); }
  case 31:{ const a=ri(6,9),b=ri(6,9); return N((a*b)+' ÷ '+a+' = ?',b,[b-1,b+1,b+2],k); }
  case 32:{ const p=pick([[1,2],[1,3],[2,3],[1,4],[3,4]]),m=ri(2,4),n=p[0],d=p[1];
    return ['Which fraction is equal to '+n+'/'+d+'?',(m*n)+'/'+(m*d),(m*n+1)+'/'+(m*d),(m*n)+'/'+(m*d+1),(n+1)+'/'+(d+1),k]; }
  case 40:{ const a=ri(21,49),b=ri(11,19); return N(a+' × '+b+' = ?',a*b,[a*b-a,a*b+10,a*b-10],k); }
  case 41:{ const d=pick([7,11,13]); const a=ri(2,Math.floor(d/2)); let b=ri(1,d-a-1); if(b===a) b=(a>1?a-1:a+1);
    return [a+'/'+d+' + '+b+'/'+d+' = ?',(a+b)+'/'+d,(a+b)+'/'+(2*d),(a+b+1)+'/'+d,Math.abs(a-b)+'/'+d,k]; }
  case 42:{ const w=ri(3,9),l=w+ri(2,5); return N('A rectangle is '+l+' units long and '+w+' units wide. What is its area?',l*w,[2*(l+w),l+w,l*w-w],k,x=>x+' square units'); }
  case 50:{ const r=T_FRAC[t]; return [r[0]+' = ?',r[1],r[2],r[3],r[4],k]; }
  case 51:{ let A=ri(12,48); if(A%10===0) A+=3; const B=ri(2,6); const f2=x=>String(Math.round(x*1000)/1000);
    return N((A/10)+' × 0.'+B+' = ?',A*B/100,[A*B/10,A*B/1000,(A+B)/10],k,f2); }
  case 52:{ const l=ri(3,6),w=ri(2,5),h=ri(2,6); return N('A box is '+l+' units long, '+w+' units wide, and '+h+' units high. What is its volume?',l*w*h,[l*w,l+w+h,2*(l*w+l*h+w*h)],k,x=>x+' cubic units'); }
  case 60:{ const p=pick([15,20,25,30,35,40]),n=ri(2,5),m=ri(6,9),thing=pick(['pencils','erasers','stickers','apples']);
    return N(n+' '+thing+' cost '+money(n*p)+'. At the same price, how much do '+m+' '+thing+' cost?',m*p,[m*p-p,m*p+p,m*p+2*p],k,money); }
  case 61:{ const r=T_DIV[t]; return [r[0]+' = ?',r[1],r[2],r[3],r[4],k]; }
  case 62:{ const p=pick([10,20,25,50,75]),n=20*ri(2,10),a=p*n/100; return N('What is '+p+'% of '+n+'?',a,[a+5,a*2,a+10],k); }
  case 70:{ const a=ri(6,12),b=ri(2,5),c=ri(3,9); return N('−'+a+' + '+b+' − (−'+c+') = ?',-a+b+c,[-a+b-c,-a-b+c,a+b+c],k,neg,true); }
  case 71:{ const x=ri(3,12),a=ri(2,6),b=ri(1,9),c=a*x-b; return N('Solve for x:  '+a+'x − '+b+' = '+c,x,[x+2,x-1,c+b],k,v=>'x = '+v); }
  case 72:{ const price=pick([20,40,60,90,120]),pct=pick([10,15,20,25]),off=price*pct,thing='coat';
    return N('A $'+price+' '+thing+' is on sale for '+pct+'% off. What is the sale price?',price*100-off,[off,price*100+off,price*100-off/2],k,c=>c%100?money(c):'$'+c/100); }
  case 80:{ const x1=ri(0,3),y1=ri(0,5),dx=ri(2,4),m=ri(2,5);
    return ['What is the slope of the line through ('+x1+', '+y1+') and ('+(x1+dx)+', '+(y1+m*dx)+')?',String(m),String(m*dx),'1/'+m,String(m+1),k]; }
  case 81:{ const r=T_PYTH[t]; return N('A right triangle has legs of '+r[0]+' and '+r[1]+'. How long is the hypotenuse?',r[2],[r[0]+r[1],r[2]+2,r[2]-1],k); }
  case 82:{ const b=pick([2,3]),m=ri(2,4),n=ri(2,b===2?4:3); return N(b+sup(m)+' × '+b+sup(n)+' = ?',Math.pow(b,m+n),[Math.pow(b,m*n),b*(m+n),Math.pow(b,m+n-1)],k); }
  case 90:{ const y=ri(1,4),x=y+ri(3,8),o=(a,b)=>'x = '+a+', y = '+b;
    return ['Solve the system:  x + y = '+(x+y)+'  and  x − y = '+(x-y),o(x,y),o(y,x),o(x+1,y-1),o(x-1,y+1),k]; }
  case 91:{ const p=ri(2,4); let q=p+ri(1,3); if(p===2&&q===3) q=5;
    return ['Factor:  x² + '+(p+q)+'x + '+(p*q),'(x + '+p+')(x + '+q+')','(x − '+p+')(x − '+q+')','(x + 1)(x + '+(p*q)+')','(x + '+(p+q)+')(x + 1)',k]; }
  case 92:{ const a=ri(2,4),b=ri(1,5),x0=b+ri(2,6),c=a*(x0-b);
    return ['Solve:  '+a+'(x − '+b+') > '+c,'x > '+x0,'x < '+x0,'x > '+(x0-b),'x > '+(x0+a),k]; }
  case 100:{ const r=T_POLY[t],n=r[0]; return N('What is the sum of the interior angles of '+(/^o/.test(r[1])?'an ':'a ')+r[1]+'?',(n-2)*180,[n*180,(n-1)*180,360],k,x=>x+'°'); }
  case 101:{ const r=T_RAD[t]; return N('What is the area of a circle with radius '+r+'?',r*r,[2*r,r,4*r*r],k,x=>x+'π'); }
  case 102:{ const r=T_SIM[t],m=r[3]; return N('Two triangles are similar. The first has sides '+r[0]+', '+r[1]+', and '+r[2]+'. The shortest side of the second is '+(m*r[0])+'. How long is its longest side?',m*r[2],[r[2]+m*r[0]-r[0],m*r[1],m*r[2]+m],k); }
  case 110:{ const r1=ri(2,7); let r2=-ri(1,4); if(r1===-r2) r2-=1; const B=-(r1+r2),C=r1*r2,o=(a,b)=>'x = '+neg(a)+' or x = '+neg(b);
    const mid=(B<0?' − ':' + ')+(Math.abs(B)===1?'':Math.abs(B))+'x';
    return ['Solve:  x²'+mid+' − '+(-C)+' = 0',o(r1,r2),o(-r1,-r2),o(r1,-r2),o(-r1,r2),k]; }
  case 111:{ const r=T_LOG[t]; return N('log'+sub(r[0])+' '+r[1]+' = ?',r[2],[r[1]/r[0],r[2]+1,r[2]-1],k); }
  case 112:{ const a=ri(2,4),b=ri(1,5),x=ri(2,4); return N('If f(x) = '+a+'x + '+b+' and g(x) = x², what is f(g('+x+'))?',a*x*x+b,[(a*x+b)*(a*x+b),a*x+b,a*x*x],k); }
  case 120:{ const r=T_TRIG[t]; return [r[0]+' = ?',r[1],r[2],r[3],r[4],k]; }
  case 121:{ const a=T_LIM[t]; return ['What is the limit of (x² − '+(a*a)+')/(x − '+a+') as x approaches '+a+'?',String(2*a),'0',String(a),'It does not exist',k]; }
  case 122:{ const a=ri(1,5),d=ri(2,5),n=pick([10,20]),last=a+(n-1)*d,sum=n*(a+last)/2;
    return N('What is the sum of the first '+n+' terms of the sequence '+a+', '+(a+d)+', '+(a+2*d)+', '+(a+3*d)+', …?',sum,[last,2*sum,sum-n],k); }
  }
}
let MATH_FORMS=null;
function buildMath(){
  MATH_FORMS=[MATH0];
  const seen=MATH0.map(g=>g.map(q=>[q[0]+'|'+q[1]]));
  for(let f=1;f<FORMS;f++){ const form=[];
    for(let g=0;g<13;g++){ const row=[];
      for(let s=0;s<3;s++){ const R=rng(f*1000+g*10+s+7); let q,key,tries=0;
        do{ q=gen(g,s,f,R); key=q[0]+'|'+q[1]; }while(seen[g][s].indexOf(key)>=0&&tries++<60);
        seen[g][s].push(key); row.push(q); }
      form.push(row); }
    MATH_FORMS.push(form); }
}

/* ---- King James New Testament: 21 questions for each grade, three for each of the seven assessments ---- */
const NT=[
 [['In what town was the Lord Jesus Christ born?','Bethlehem','Nazareth','Jerusalem','Rome','the birth of the Lord Jesus Christ'],
  ['Who was the mother of the Lord Jesus Christ?','Mary','Martha','Elisabeth','Ruth','the family of the Lord Jesus Christ'],
  ['How many disciples did the Lord Jesus Christ choose to be his apostles?','Twelve','Seven','Ten','Three','the twelve apostles'],
  ['The Lord Jesus Christ is the Son of whom?','God','Moses','Abraham','David','the Son of God'],
  ['What did the wise men follow to find the young child?','A star','A cloud','A river','A dove','the wise men'],
  ['Where was the baby laid after he was born?','In a manger','In a palace bed','In a boat','In a basket on the river','the birth of the Lord Jesus Christ'],
  ['Who told the shepherds that a Saviour was born?','An angel of the Lord','A king','A wise man','A soldier','the shepherds'],
  ['Who was the husband of Mary?','Joseph','Peter','Zacharias','Herod','the family of the Lord Jesus Christ'],
  ['What work did Peter and Andrew do before they followed the Lord Jesus Christ?','They were fishers','They were shepherds','They were carpenters','They were soldiers','the calling of the disciples'],
  ['What did the Lord Jesus Christ say to the wind and the sea to calm the storm?','“Peace, be still”','“Let there be light”','“Arise and walk”','“Go in peace”','calming the storm'],
  ['What is the first book of the New Testament?','Matthew','Genesis','John','Acts','the books of the New Testament'],
  ['The Lord Jesus Christ said, “Suffer the little children to come unto ___.”','me','the temple','the city','the sea','the Lord and the little children'],
  ['What did the Lord Jesus Christ do for blind men who came to him?','He made them see','He sent them away','He gave them money','He taught them to fish','healing the blind'],
  ['In which town did the Lord Jesus Christ grow up?','Nazareth','Bethlehem','Rome','Damascus','the childhood of the Lord Jesus Christ'],
  ['When we pray, what did the Lord Jesus Christ teach us to call God?','“Our Father”','“Great Caesar”','“Our Master Moses”','“Dear Angel”','the Lord’s Prayer'],
  ['What gifts did the wise men bring?','Gold, frankincense, and myrrh','Bread, fish, and wine','Silver, sheep, and oil','Robes, rings, and shoes','the wise men'],
  ['Who is the good shepherd?','The Lord Jesus Christ','Peter','Pilate','Herod','the good shepherd'],
  ['On what did the Lord Jesus Christ ride into Jerusalem?','A colt, the foal of an ass','A white horse','A camel','An ox','the entry into Jerusalem'],
  ['In the parable, what did the shepherd do when one of his hundred sheep was lost?','He went after it until he found it','He bought another sheep','He forgot about it','He sold the other sheep','the parable of the lost sheep'],
  ['What is the last book of the New Testament?','Revelation','Jude','Acts','John','the books of the New Testament'],
  ['After he rose from the dead and showed himself to his disciples, where did the Lord Jesus Christ go?','He was taken up into Heaven','He went to Egypt','He went to Rome','He stayed in the tomb','the ascension']],
 [['With what did the Lord Jesus Christ feed about five thousand men?','Five loaves and two fishes','Seven loaves and one fish','Twelve baskets of bread','Manna from heaven','the feeding of the five thousand'],
  ['Who baptized the Lord Jesus Christ in the river Jordan?','John the Baptist','Peter','Paul','Andrew','the baptism of the Lord Jesus Christ'],
  ['When the disciples were in a ship at night, how did the Lord Jesus Christ come to them?','Walking on the sea','In another ship','Swimming','Riding on a cloud','the miracles on the sea'],
  ['At the marriage in Cana, what did the Lord Jesus Christ turn the water into?','Wine','Milk','Oil','Honey','the marriage in Cana'],
  ['When the Lord Jesus Christ was baptized, what came down upon him like a dove?','The Spirit of God','A cloud','Fire','An angel','the baptism of the Lord Jesus Christ'],
  ['How many days did the Lord Jesus Christ fast in the wilderness?','Forty','Seven','Three','Twelve','the temptation in the wilderness'],
  ['Who tempted the Lord Jesus Christ in the wilderness?','The devil','Herod','Pilate','Judas','the temptation in the wilderness'],
  ['In the parable, the wise man built his house upon what?','A rock','The sand','The grass','The water','the wise and foolish builders'],
  ['Which disciple walked on the water toward the Lord Jesus Christ and began to sink?','Peter','John','Thomas','Philip','the miracles on the sea'],
  ['After the five thousand were fed, how many baskets of fragments were taken up?','Twelve','Seven','Five','Two','the feeding of the five thousand'],
  ['How did four men bring a man sick of the palsy to the Lord Jesus Christ?','They let him down through the roof','They carried him through a window','They called from the street','They waited until morning','the healing of the man sick of the palsy'],
  ['Ten lepers were cleansed. How many turned back to give thanks?','One','Ten','Five','None','the ten lepers'],
  ['What did the Lord Jesus Christ say to the man sick of the palsy?','“Arise, and take up thy bed”','“Go, wash in the pool”','“Stretch forth thine hand”','“Receive thy sight”','the healing of the man sick of the palsy'],
  ['Which king sought to destroy the young child?','Herod','Pilate','Caesar','Agrippa','the flight into Egypt'],
  ['To what country did Joseph take the young child and his mother to escape?','Egypt','Syria','Greece','Persia','the flight into Egypt'],
  ['When the Lord Jesus Christ was twelve years old, where did his parents find him?','In the temple','In the carpenter’s shop','By the sea','In Bethlehem','the childhood of the Lord Jesus Christ'],
  ['A poor widow cast two mites into the treasury. What did the Lord Jesus Christ say about her?','She cast in more than they all','She gave too little','She should have kept it','He said nothing','the widow’s mites'],
  ['At the last supper, what did the Lord Jesus Christ do to his disciples’ feet?','He washed them','He anointed them with oil','He put new shoes on them','Nothing','the washing of the disciples’ feet'],
  ['Whose daughter, about twelve years old, did the Lord Jesus Christ raise from the dead?','Jairus','Zacchaeus','Cornelius','Nicodemus','the raising of Jairus’ daughter'],
  ['What happened when a sick woman touched the hem of his garment?','She was made whole','She was sent away','The garment was torn','Nothing happened','the woman who touched his garment'],
  ['What did the Lord Jesus Christ say he would make the fishermen who followed him?','Fishers of men','Kings','Rich men','Soldiers','the calling of the disciples']],
 [['Which man, little of stature, climbed a sycomore tree to see the Lord Jesus Christ?','Zacchaeus','Nicodemus','Bartimaeus','Lazarus','Zacchaeus'],
  ['How did the Lord Jesus Christ die?','He was crucified on a cross','He was stoned','He died of sickness','He was thrown to lions','the crucifixion'],
  ['On which day did the Lord Jesus Christ rise from the dead?','The third day','The first day after he died','The seventh day','The fortieth day','the resurrection'],
  ['In the parable of the prodigal son, what did the father do when his son came home?','He ran, fell on his neck, and kissed him','He sent him away','He made him a hired servant','He would not see him','the parable of the prodigal son'],
  ['What did the soldiers put on the head of the Lord Jesus Christ?','A crown of thorns','A crown of gold','A helmet','A white cloth','the crucifixion'],
  ['Who came first to the sepulchre early on the first day of the week?','Mary Magdalene','Martha','Pilate’s wife','Salome alone','the resurrection'],
  ['Which disciple said he would not believe unless he saw the print of the nails?','Thomas','Peter','Andrew','James','Thomas'],
  ['What was the place called where the Lord Jesus Christ was crucified?','Calvary, also called Golgotha','Bethany','Cana','Capernaum','the crucifixion'],
  ['How many malefactors were crucified with the Lord Jesus Christ?','Two','One','Three','None','the crucifixion'],
  ['In the parable of the sower, what is the seed?','The word of God','Money','Children','Good works','the parable of the sower'],
  ['What did the Lord Jesus Christ pray on the cross for those who crucified him?','“Father, forgive them; for they know not what they do”','“Father, judge them”','“Depart from me”','He said nothing','the words from the cross'],
  ['Who rolled back the stone from the door of the sepulchre?','The angel of the Lord','The soldiers','The disciples','Pilate’s servants','the resurrection'],
  ['Who laid the body of the Lord Jesus Christ in his own new tomb?','Joseph of Arimathaea','Simon Peter','Pilate','Barabbas','the burial'],
  ['Zacchaeus was chief among whom?','The publicans','The priests','The soldiers','The fishers','Zacchaeus'],
  ['For how many days did the risen Lord Jesus Christ show himself before he was taken up?','Forty','Three','Seven','Fifty','the forty days after the resurrection'],
  ['At the last supper the Lord Jesus Christ said, “this do in remembrance of ___.”','me','Moses','the passover','the prophets','the Lord’s supper'],
  ['Where did the Lord Jesus Christ pray the night he was taken?','Gethsemane','Eden','Bethany','Cana','Gethsemane'],
  ['What happened to the veil of the temple when the Lord Jesus Christ died?','It was rent in twain from the top to the bottom','It was burned','It was taken away','Nothing happened to it','the crucifixion'],
  ['What is the first and great commandment?','Thou shalt love the Lord thy God with all thy heart','Thou shalt not steal','Honour thy father and thy mother','Remember the sabbath day','the great commandment'],
  ['What did blind Bartimaeus cry out?','“Jesus, thou Son of David, have mercy on me”','“Give me money”','“Who is there?”','“Lead me home”','blind Bartimaeus'],
  ['Who bore the cross after the Lord Jesus Christ?','Simon, a Cyrenian','Simon Peter','Joseph','Barabbas','the way to the cross']],
 [['Which are the four Gospels?','Matthew, Mark, Luke, and John','Matthew, Mark, Luke, and Acts','Peter, James, John, and Jude','Mark, Luke, John, and Romans','the four Gospels'],
  ['Which disciple betrayed the Lord Jesus Christ for thirty pieces of silver?','Judas Iscariot','Peter','Thomas','Matthew','the betrayal'],
  ['In the parable, who stopped to help the man who fell among thieves?','A Samaritan','A priest','A Levite','A Pharisee','the parable of the good Samaritan'],
  ['How many books are in the New Testament?','Twenty-seven','Thirty-nine','Sixty-six','Twelve','the books of the New Testament'],
  ['Which two apostles were the sons of Zebedee?','James and John','Peter and Andrew','Philip and Bartholomew','Simon and Jude','the twelve apostles'],
  ['Who was the brother of Simon Peter?','Andrew','James','John','Matthew','the twelve apostles'],
  ['Which apostle was a publican before he followed the Lord Jesus Christ?','Matthew','Thomas','Philip','Andrew','the twelve apostles'],
  ['In the parable of the sower, what happened to the seed that fell on good ground?','It brought forth fruit','The fowls devoured it','It withered away','The thorns choked it','the parable of the sower'],
  ['In the parable of the talents, what did the servant with one talent do?','He hid it in the earth','He traded and gained another','He gave it to the poor','He lost it','the parable of the talents'],
  ['In the parable, what did the younger son do with his portion of goods?','He wasted it with riotous living','He bought a field','He gave it to his brother','He saved it','the parable of the prodigal son'],
  ['Which book comes right after the four Gospels?','Acts','Romans','Revelation','Hebrews','the books of the New Testament'],
  ['Who was numbered with the eleven apostles in the place of Judas?','Matthias','Barnabas','Paul','Silas','the twelve apostles'],
  ['In the parable, which two men went up into the temple to pray?','A Pharisee and a publican','A priest and a Levite','A rich man and Lazarus','A father and his son','the parable of the Pharisee and the publican'],
  ['With what sign did Judas betray the Lord Jesus Christ?','A kiss','A shout','A letter','A trumpet','the betrayal'],
  ['The kingdom of heaven is like a grain of which seed, the least of all seeds?','Mustard seed','Wheat','Barley','Fig seed','the parable of the mustard seed'],
  ['Which three disciples were with the Lord Jesus Christ when he was transfigured?','Peter, James, and John','Andrew, Philip, and Thomas','Matthew, Mark, and Luke','Peter, Andrew, and Judas','the transfiguration'],
  ['Who appeared talking with the Lord Jesus Christ when he was transfigured?','Moses and Elias','Abraham and Isaac','David and Solomon','Adam and Noah','the transfiguration'],
  ['Which Gospel begins, “In the beginning was the Word”?','John','Matthew','Mark','Luke','the four Gospels'],
  ['In the account of the rich man and Lazarus, where was the beggar carried when he died?','Into Abraham’s bosom','Into the temple','To a tomb in Bethany','To the rich man’s house','the rich man and Lazarus'],
  ['What is the second commandment, like unto the first?','Thou shalt love thy neighbour as thyself','Thou shalt not steal','Honour thy father and thy mother','Remember the sabbath day','the great commandment'],
  ['What did Judas do with the thirty pieces of silver afterward?','He cast them down in the temple','He bought a house','He gave them to the poor','He kept them','the betrayal']],
 [['Who denied the Lord Jesus Christ three times before the cock crew?','Peter','John','Judas','Thomas','Peter’s denial'],
  ['Finish John 3:16: “For God so loved the world, that he gave his only begotten ___.”','Son','Word','Spirit','Law','John 3:16'],
  ['What happened to the disciples on the day of Pentecost?','They were filled with the Holy Ghost and spoke with other tongues','They were all put in prison','They saw the Lord ascend into Heaven','They chose seven deacons','the day of Pentecost'],
  ['Who stood up and preached on the day of Pentecost?','Peter','John','James','Stephen','the day of Pentecost'],
  ['About how many souls were added to them on the day of Pentecost?','Three thousand','Five hundred','One hundred and twenty','Twelve','the day of Pentecost'],
  ['Finish John 14:6: “I am the way, the truth, and the ___.”','life','light','door','vine','John 14:6'],
  ['What did Peter say to the lame man at the gate called Beautiful?','“Silver and gold have I none; but such as I have give I thee”','“Go, shew thyself to the priest”','“Thy faith hath saved thee”','“Wait for the moving of the water”','the lame man healed'],
  ['Which husband and wife lied about the price of their land and fell down dead?','Ananias and Sapphira','Aquila and Priscilla','Zacharias and Elisabeth','Felix and Drusilla','Ananias and Sapphira'],
  ['What did Peter do after he denied the Lord Jesus Christ the third time?','He went out and wept bitterly','He ran to Galilee','He drew his sword','He fell asleep','Peter’s denial'],
  ['Which is the shortest verse in the King James Holy Bible?','“Jesus wept.”','“Rejoice evermore.”','“Pray without ceasing.”','“God is love.”','John 11:35'],
  ['Whom did the risen Lord Jesus Christ ask three times, “lovest thou me?”','Peter','John','Thomas','Philip','Peter restored'],
  ['On the day of Pentecost, what appeared unto the disciples and sat upon each of them?','Cloven tongues like as of fire','Doves','A bright cloud','Rain','the day of Pentecost'],
  ['Whom did the Lord Jesus Christ promise to send after he went away?','The Comforter, the Holy Ghost','A legion of angels','A new king','Another prophet like Moses','the promise of the Comforter'],
  ['Finish John 10:11: “the good shepherd giveth his life for the ___.”','sheep','world','nation','lost','the good shepherd'],
  ['Whose ear did Peter cut off?','The servant of the high priest','Judas','A Roman soldier','Pilate’s servant','the arrest in the garden'],
  ['Who was released to the people instead of the Lord Jesus Christ?','Barabbas','Simon','Matthias','Lazarus','the trial before Pilate'],
  ['Finish Acts 2:38: “Repent, and be ___ every one of you in the name of Jesus Christ for the remission of sins.”','baptized','circumcised','anointed','taught','Acts 2:38'],
  ['About how many disciples were together in Acts 1 before the day of Pentecost?','About an hundred and twenty','Twelve','Seventy','Three thousand','the upper room'],
  ['In which city were the apostles told to wait for the promise of the Father?','Jerusalem','Galilee','Bethlehem','Antioch','the promise of the Father'],
  ['Finish Matthew 28:19: “Go ye therefore, and teach all ___.”','nations','children','Israel','disciples','the great commission'],
  ['Finish John 1:29: “Behold the ___ of God, which taketh away the sin of the world.”','Lamb','Son','Word','King','the Lamb of God']],
 [['Who was called Saul and met the Lord on the road to Damascus?','Paul','Barnabas','Silas','Timothy','the conversion of Paul'],
  ['Who was stoned to death in Acts 7, the first to die for his faith after the Lord ascended?','Stephen','James','Philip','Peter','Stephen'],
  ['Where is the Sermon on the Mount found?','Matthew chapters 5 to 7','Mark chapters 1 to 3','John chapters 14 to 17','Acts chapters 1 and 2','the Sermon on the Mount'],
  ['What shined round about Saul on the road to Damascus?','A light from heaven','A pillar of cloud','A burning bush','A great star','the conversion of Paul'],
  ['Which disciple at Damascus was sent to put his hands on Saul that he might receive his sight?','Ananias','Barnabas','Peter','Philip','the conversion of Paul'],
  ['Whom did Philip baptize on the desert road as the man read Esaias the prophet?','A man of Ethiopia, an eunuch','A Roman centurion','A Greek merchant','A Pharisee','Philip and the Ethiopian'],
  ['Finish Matthew 5:8: “Blessed are the pure in heart: for they shall ___.”','see God','inherit the earth','be comforted','obtain mercy','the Beatitudes'],
  ['Finish Matthew 5:5: “Blessed are the meek: for they shall ___.”','inherit the earth','see God','be filled','be called the children of God','the Beatitudes'],
  ['Finish Matthew 5:14: “Ye are the ___ of the world.”','light','hope','bread','joy','the Sermon on the Mount'],
  ['When Stephen was stoned, at whose feet did the witnesses lay down their clothes?','Saul','Peter','Gamaliel','Caiaphas','Stephen'],
  ['How did Saul escape from Damascus?','He was let down by the wall in a basket','He sailed away in a ship','He rode out by night','He walked out in disguise','the conversion of Paul'],
  ['Whom did Peter raise from the dead at Joppa?','Tabitha, called Dorcas','Lydia','Rhoda','Priscilla','Peter at Joppa'],
  ['Finish Matthew 7:7: “Ask, and it shall be given you; seek, and ye shall find; ___, and it shall be opened unto you.”','knock','pray','wait','believe','the Sermon on the Mount'],
  ['Who brought Peter out of prison in Acts 12?','The angel of the Lord','The keeper of the prison','Rhoda','A centurion','Peter delivered from prison'],
  ['How many men were chosen in Acts 6 to serve tables?','Seven','Twelve','Three','Seventy','the seven chosen'],
  ['Finish Matthew 6:24: “Ye cannot serve God and ___.”','mammon','Caesar','Baal','men','the Sermon on the Mount'],
  ['Finish Matthew 6:33: “But seek ye first the kingdom of God, and his ___.”','righteousness','glory','power','peace','the Sermon on the Mount'],
  ['What was Saul doing to the church before he met the Lord?','Making havock of it and committing men and women to prison','Giving alms to it','Teaching in it','Guarding it','the conversion of Paul'],
  ['What did Stephen cry as he died?','“Lord, lay not this sin to their charge”','“Lord, destroy them”','“Let me go”','He said nothing','Stephen'],
  ['In which chapter is the prayer that begins, “Our Father which art in heaven”?','Matthew 6','Matthew 13','John 17','Mark 1','the Lord’s Prayer'],
  ['For what did Simon the sorcerer offer the apostles money?','The power to give the Holy Ghost by laying on hands','To be healed','To be made an apostle','A field','Simon the sorcerer']],
 [['Who wrote the Acts of the Apostles?','Luke','Paul','Peter','John','the writers of the New Testament'],
  ['Which book lists the fruit of the Spirit — love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance?','Galatians','Ephesians','Romans','James','the fruit of the Spirit'],
  ['Whom did the Lord Jesus Christ raise from the dead after he had been in the grave four days?','Lazarus','The daughter of Jairus','The widow’s son at Nain','Eutychus','the raising of Lazarus'],
  ['Who wrote the epistles from Romans through Philemon?','Paul','Peter','John','Luke','the writers of the New Testament'],
  ['To whom are the Gospel of Luke and the Acts of the Apostles addressed?','Theophilus','Timothy','Titus','Philemon','the writers of the New Testament'],
  ['Who were the sisters of Lazarus?','Mary and Martha','Mary and Elisabeth','Priscilla and Lydia','Joanna and Susanna','the raising of Lazarus'],
  ['To whom did the Lord Jesus Christ say, “I am the resurrection, and the life”?','Martha','Mary Magdalene','Peter','Thomas','the raising of Lazarus'],
  ['Finish Galatians 5:16: “Walk in the Spirit, and ye shall not fulfil the lust of the ___.”','flesh','world','eyes','heart','walking in the Spirit'],
  ['Which Gospel writer is called “the beloved physician”?','Luke','Mark','Matthew','John','the writers of the New Testament'],
  ['In which city were Paul and Silas in prison when a great earthquake opened the doors?','Philippi','Ephesus','Corinth','Athens','Paul and Silas at Philippi'],
  ['What did the keeper of the prison at Philippi ask Paul and Silas?','“Sirs, what must I do to be saved?”','“Who opened the doors?”','“Where are the prisoners?”','“Are ye Romans?”','Paul and Silas at Philippi'],
  ['Which seller of purple had her heart opened by the Lord to attend to the things Paul spoke?','Lydia','Dorcas','Phebe','Priscilla','Lydia'],
  ['At Athens, Paul found an altar with which inscription?','TO THE UNKNOWN GOD','TO DIANA OF THE EPHESIANS','TO JUPITER','TO CAESAR','Paul at Athens'],
  ['Which young man fell down from the third loft while Paul was long preaching?','Eutychus','Tychicus','Timotheus','Trophimus','Paul at Troas'],
  ['Finish Galatians 6:7: “whatsoever a man soweth, that shall he also ___.”','reap','eat','lose','keep','sowing and reaping'],
  ['From which mount was the Lord Jesus Christ taken up into Heaven?','The mount called Olivet','Mount Sinai','Mount Carmel','Mount Tabor','the ascension'],
  ['Which husband and wife were tentmakers with Paul?','Aquila and Priscilla','Ananias and Sapphira','Zacharias and Elisabeth','Andronicus and Junia','Paul’s fellow workers'],
  ['On which island did Paul come ashore after the shipwreck?','Melita','Patmos','Cyprus','Crete','Paul’s voyage to Rome'],
  ['What fastened on Paul’s hand at the fire on the island?','A viper','A scorpion','A chain','A burning coal','Paul’s voyage to Rome'],
  ['Whom did Paul call “my own son in the faith,” the son of Eunice?','Timothy','Titus','Mark','Silas','Paul’s fellow workers'],
  ['To which city was Paul taken as a prisoner because he had appealed unto Caesar?','Rome','Athens','Jerusalem','Antioch','Paul’s voyage to Rome']],
 [['Which chapter begins, “Now faith is the substance of things hoped for, the evidence of things not seen”?','Hebrews 11','Romans 8','James 2','1 Corinthians 13','Hebrews 11, the faith chapter'],
  ['Which Roman governor delivered the Lord Jesus Christ to be crucified?','Pontius Pilate','Herod','Felix','Caesar Augustus','the trial before Pilate'],
  ['Which apostle received the Revelation on the isle called Patmos?','John','Peter','Paul','James','the book of Revelation'],
  ['Finish Hebrews 11:6: “without faith it is impossible to ___ him.”','please','see','know','serve','Hebrews 11, the faith chapter'],
  ['What did Pilate do before the multitude to say he was innocent of this blood?','He washed his hands','He tore his robe','He left the city','He offered a sacrifice','the trial before Pilate'],
  ['What title did Pilate write and put on the cross?','JESUS OF NAZARETH THE KING OF THE JEWS','THE SON OF DAVID','THE PROPHET OF GALILEE','THE TEACHER OF ISRAEL','the crucifixion'],
  ['Which high priest said it was expedient that one man should die for the people?','Caiaphas','Annas','Gamaliel','Ananias','the trial of the Lord Jesus Christ'],
  ['Finish Revelation 1:8: “I am Alpha and Omega, the beginning and the ___.”','ending','light','glory','first','the book of Revelation'],
  ['In Revelation 21, what does John see coming down from God out of heaven?','The holy city, new Jerusalem','The ark of the covenant','The temple of Solomon','A golden throne','the book of Revelation'],
  ['In Revelation 5, with how many seals was the book sealed?','Seven','Twelve','Four','Ten','the book of Revelation'],
  ['In Revelation 5, who was found worthy to open the book?','The Lamb, the Lion of the tribe of Juda','Michael the archangel','John','One of the elders','the book of Revelation'],
  ['According to Hebrews 11, who by faith “prepared an ark to the saving of his house”?','Noah','Abraham','Moses','Enoch','Hebrews 11, the faith chapter'],
  ['According to Hebrews 11, who by faith “was translated that he should not see death”?','Enoch','Abel','Noah','Isaac','Hebrews 11, the faith chapter'],
  ['Finish Hebrews 12:2: “Looking unto Jesus the author and ___ of our faith.”','finisher','giver','keeper','captain','the letter to the Hebrews'],
  ['What message did Pilate’s wife send to him?','“Have thou nothing to do with that just man”','“Release Barabbas”','“Send him to Caesar”','“Ask the priests”','the trial before Pilate'],
  ['To whom did Pilate send the Lord Jesus Christ when he learned he was of Galilee?','Herod','Caiaphas','Felix','Caesar','the trial before Pilate'],
  ['Finish Revelation 3:20: “Behold, I stand at the door, and ___.”','knock','wait','call','watch','the book of Revelation'],
  ['Which short epistle stands just before Revelation?','Jude','3 John','Hebrews','James','the books of the New Testament'],
  ['Finish Hebrews 13:8: “Jesus Christ the same yesterday, and to day, and ___.”','for ever','to morrow','always','evermore','the letter to the Hebrews'],
  ['Finish Romans 10:17: “faith cometh by hearing, and hearing by the ___.”','word of God','Spirit','law','preacher','faith and hearing'],
  ['What did Pilate ask the Lord Jesus Christ in John 18:38?','“What is truth?”','“What is sin?”','“What is faith?”','“What is the law?”','the trial before Pilate']],
 [['Finish Ephesians 2:8: “For by grace are ye saved through ___.”','faith','works','the law','baptism','salvation by grace through faith'],
  ['To whose house was Peter sent in Acts 10, where the Holy Ghost fell on the Gentiles?','Cornelius','Simon the tanner','Lydia','The Philippian jailer','the Gospel going to the Gentiles'],
  ['Which chapter teaches that without charity “I am nothing”?','1 Corinthians 13','Romans 12','Galatians 5','1 John 4','1 Corinthians 13, the charity chapter'],
  ['Finish Ephesians 2:10: “we are his workmanship, created in Christ Jesus unto ___.”','good works','glory','salvation','rest','salvation by grace through faith'],
  ['In his vision at Joppa, what did Peter see let down from heaven?','A great sheet with all manner of beasts','A ladder with angels','A scroll written within','A golden candlestick','the Gospel going to the Gentiles'],
  ['What did the voice say to Peter in his vision?','“What God hath cleansed, that call not thou common”','“Go not to the Gentiles”','“Arise, and go to Damascus”','“Feed my sheep”','the Gospel going to the Gentiles'],
  ['Cornelius was a centurion of which band?','The Italian band','Augustus’ band','The Syrian band','The temple guard','the Gospel going to the Gentiles'],
  ['Finish 1 Corinthians 13:13: “now abideth faith, hope, charity, these three; but the greatest of these is ___.”','charity','faith','hope','knowledge','1 Corinthians 13, the charity chapter'],
  ['Finish 1 Corinthians 13:4: “Charity suffereth long, and is ___.”','kind','strong','wise','bold','1 Corinthians 13, the charity chapter'],
  ['Finish Ephesians 4:5: “One Lord, one faith, one ___.”','baptism','church','hope','law','the unity of the faith'],
  ['Finish Romans 8:28: “all things work together for good to them that ___.”','love God','work hard','keep the law','are wise','Romans 8'],
  ['Finish Romans 8:1: “There is therefore now no condemnation to them which are in ___.”','Christ Jesus','the church','the law','the light','Romans 8'],
  ['Finish Philippians 4:13: “I can do all things through Christ which ___ me.”','strengtheneth','loveth','saveth','calleth','Philippians 4:13'],
  ['Finish Romans 1:16: “I am not ashamed of the gospel of Christ: for it is the ___ of God unto salvation.”','power','gift','word','wisdom','Romans 1:16'],
  ['Finish 2 Corinthians 5:17: “if any man be in Christ, he is a new ___.”','creature','man','child','servant','the new creature'],
  ['Finish Ephesians 6:1: “Children, obey your parents in the Lord: for this is ___.”','right','good','wise','the law','children and parents'],
  ['Finish Titus 3:5: “Not by works of righteousness which we have done, but according to his ___ he saved us.”','mercy','power','promise','will','salvation by mercy'],
  ['In which chapter does Paul deliver the Lord’s supper: “this do in remembrance of me”?','1 Corinthians 11','Romans 6','Galatians 3','Ephesians 5','the Lord’s supper'],
  ['Finish Romans 12:1: “present your bodies a living ___.”','sacrifice','temple','witness','stone','Romans 12'],
  ['Finish Ephesians 5:25: “Husbands, love your wives, even as Christ also loved the ___.”','church','world','disciples','lost','Ephesians 5'],
  ['Finish Galatians 2:20: “nevertheless I live; yet not I, but Christ ___ in me.”','liveth','worketh','abideth','reigneth','Galatians 2:20']],
 [['Which book says, “For all have sinned, and come short of the glory of God”?','Romans','Hebrews','Galatians','1 John','the letter to the Romans'],
  ['Which Pharisee came to the Lord Jesus Christ by night and was told, “Ye must be born again”?','Nicodemus','Gamaliel','Joseph of Arimathaea','Simon','the new birth'],
  ['Who went with Paul on his first missionary journey?','Barnabas','Silas','Timothy','Titus','Paul’s missionary journeys'],
  ['Finish Romans 5:8: “while we were yet sinners, Christ ___ for us.”','died','prayed','suffered','came','the letter to the Romans'],
  ['Finish Romans 10:9: if thou shalt confess the Lord Jesus and believe in thine heart that God hath raised him from the dead, “thou shalt be ___.”','saved','blessed','healed','forgiven','the letter to the Romans'],
  ['Finish John 3:3: “Except a man be born again, he cannot see the ___.”','kingdom of God','face of God','light','resurrection','the new birth'],
  ['In John 3:14, the Son of man must be lifted up as Moses lifted up what?','The serpent in the wilderness','The rod over the sea','The tables of stone','The tabernacle','the new birth'],
  ['At Lystra, what did the people call Barnabas and Paul after the cripple was healed?','Jupiter and Mercurius','Moses and Elias','Kings of the Jews','Angels of God','Paul’s missionary journeys'],
  ['Who departed from Paul and Barnabas at Perga and returned to Jerusalem?','John, whose surname was Mark','Silas','Timotheus','Luke','Paul’s missionary journeys'],
  ['Which sorcerer was struck blind for a season at Paphos?','Elymas','Simon','Sceva','Demetrius','Paul’s missionary journeys'],
  ['Whom did Paul choose to go with him on his second journey?','Silas','Barnabas','Apollos','Peter','Paul’s missionary journeys'],
  ['Finish Romans 12:2: “be ye transformed by the renewing of your ___.”','mind','heart','spirit','faith','the letter to the Romans'],
  ['Finish Romans 6:4: “even so we also should walk in ___ of life.”','newness','fulness','light','hope','the letter to the Romans'],
  ['From which church were Barnabas and Saul sent out in Acts 13?','Antioch','Jerusalem','Ephesus','Rome','Paul’s missionary journeys'],
  ['Finish Romans 3:10: “There is none righteous, no, not ___.”','one','many','the wise','the priests','the letter to the Romans'],
  ['Finish Romans 5:1: “being justified by faith, we have ___ with God.”','peace','favour','life','standing','the letter to the Romans'],
  ['To whom did the Lord Jesus Christ say, “God is a Spirit: and they that worship him must worship him in spirit and in truth”?','The woman of Samaria','Nicodemus','The Pharisees','Pilate','the woman at the well'],
  ['Finish John 8:32: “ye shall know the truth, and the truth shall make you ___.”','free','wise','clean','strong','John 8:32'],
  ['Which silversmith stirred up the uproar at Ephesus?','Demetrius','Alexander','Gaius','Sceva','Paul at Ephesus'],
  ['In Paul’s vision at Troas, what did the man say?','“Come over into Macedonia, and help us”','“Depart out of Asia”','“Go up to Jerusalem”','“Thou must see Rome”','Paul’s missionary journeys'],
  ['Which eloquent man, mighty in the scriptures, was born at Alexandria?','Apollos','Aquila','Titus','Crispus','Apollos']],
 [['In which city were the disciples first called Christians?','Antioch','Jerusalem','Ephesus','Corinth','the church at Antioch'],
  ['How many churches in Asia are addressed in Revelation chapters 2 and 3?','Seven','Three','Twelve','Ten','the seven churches'],
  ['In the armour of God in Ephesians 6, what is “the sword of the Spirit”?','The word of God','Faith','Righteousness','Prayer','the armour of God'],
  ['Which church in Revelation was “neither cold nor hot”?','The church of the Laodiceans','The church of Ephesus','The church in Smyrna','The church in Philadelphia','the seven churches'],
  ['Which church was told, “thou hast left thy first love”?','Ephesus','Sardis','Pergamos','Thyatira','the seven churches'],
  ['In the armour of God, what is the shield?','The shield of faith','The shield of righteousness','The shield of salvation','The shield of truth','the armour of God'],
  ['In the armour of God, what is the helmet?','The helmet of salvation','The helmet of faith','The helmet of peace','The helmet of hope','the armour of God'],
  ['In the armour of God, what is the breastplate?','The breastplate of righteousness','The breastplate of faith','The breastplate of truth','The breastplate of salvation','the armour of God'],
  ['According to Ephesians 6:12, against what do we wrestle?','Principalities, powers, and the rulers of the darkness of this world','Flesh and blood','The kings of the earth','Unbelieving men','the armour of God'],
  ['Who went to Tarsus to seek Saul and brought him to Antioch?','Barnabas','Peter','Ananias','Silas','the church at Antioch'],
  ['Which prophet signified by the Spirit that there should be great dearth throughout all the world?','Agabus','Silas','Judas Barsabas','Simeon','the church at Antioch'],
  ['In 1 Thessalonians 4, where shall those who are alive and remain meet the Lord?','In the air','In Jerusalem','On the mount of Olives','In the temple','the coming of the Lord'],
  ['Finish 2 Corinthians 5:10: “we must all appear before the ___ of Christ.”','judgment seat','throne','face','angels','the judgment seat'],
  ['Finish Philippians 2:10: “at the name of Jesus every ___ should bow.”','knee','head','king','nation','Philippians 2'],
  ['Finish Colossians 1:18: “he is the head of the body, the ___.”','church','world','kingdom','temple','Colossians 1'],
  ['Finish 1 Timothy 2:5: “one God, and one ___ between God and men, the man Christ Jesus.”','mediator','priest','prophet','covenant','the one mediator'],
  ['Finish 1 John 1:9: “If we confess our sins, he is faithful and just to ___ us our sins.”','forgive','shew','remember','judge','confession and forgiveness'],
  ['What was promised to the church in Smyrna: “be thou faithful unto death, and I will give thee” what?','A crown of life','A white stone','A new name','The morning star','the seven churches'],
  ['Finish 1 Corinthians 6:19: “your body is the temple of the ___.”','Holy Ghost','living God','Lord','church','the temple of the Holy Ghost'],
  ['Finish 1 Peter 5:8: “your adversary the devil, as a ___, walketh about, seeking whom he may devour.”','roaring lion','serpent','thief','wolf','1 Peter 5:8'],
  ['In Revelation 20, for how many years is Satan bound?','A thousand','Seven','Forty','Three and a half','the thousand years']],
 [['Which book explains the priesthood of the Lord Jesus Christ “after the order of Melchisedec”?','Hebrews','Romans','Revelation','1 Peter','the letter to the Hebrews'],
  ['Which book says, “faith without works is dead”?','James','Romans','Galatians','Jude','the letter of James'],
  ['What question did the apostles and elders settle at Jerusalem in Acts 15?','Whether Gentile believers must be circumcised and keep the law of Moses','Who should replace Judas as an apostle','Whether Paul was a true apostle','Where the Gospel should be preached first','the council at Jerusalem'],
  ['Finish Hebrews 4:12: “the word of God is quick, and powerful, and sharper than any ___.”','twoedged sword','arrow','flame','spear','the letter to the Hebrews'],
  ['Finish Hebrews 9:27: “it is appointed unto men once to die, but after this the ___.”','judgment','resurrection','rest','kingdom','the letter to the Hebrews'],
  ['Finish Hebrews 9:22: “without shedding of blood is no ___.”','remission','covenant','salvation','worship','the letter to the Hebrews'],
  ['Finish James 1:22: “be ye doers of the word, and not ___ only.”','hearers','readers','teachers','believers','the letter of James'],
  ['Finish James 1:5: “If any of you lack ___, let him ask of God.”','wisdom','faith','bread','strength','the letter of James'],
  ['In James 3, which little member is “a fire, a world of iniquity”?','The tongue','The eye','The hand','The heart','the letter of James'],
  ['At the council in Acts 15, who said, “my sentence is, that we trouble not them”?','James','Peter','Paul','Barnabas','the council at Jerusalem'],
  ['Over whom did Paul and Barnabas contend so sharply that they departed asunder?','John, whose surname was Mark','Timotheus','Titus','Silas','the council at Jerusalem'],
  ['Finish Hebrews 1:2: God “hath in these last days spoken unto us by his ___.”','Son','prophets','angels','apostles','the letter to the Hebrews'],
  ['Finish Hebrews 10:25: “Not forsaking the ___ of ourselves together.”','assembling','gathering','prayers','fellowship','the letter to the Hebrews'],
  ['Finish Galatians 3:24: “the law was our ___ to bring us unto Christ.”','schoolmaster','judge','shepherd','guide','the law and faith'],
  ['Finish Galatians 3:28: “for ye are all ___ in Christ Jesus.”','one','free','sons','saved','the law and faith'],
  ['Finish 1 Peter 2:9: “ye are a chosen generation, a royal ___.”','priesthood','nation','family','house','the letters of Peter'],
  ['Finish 2 Peter 3:8: “one day is with the Lord as a ___ years.”','thousand','hundred','seven','ten thousand','the letters of Peter'],
  ['Finish James 4:7: “Resist the devil, and he will ___ from you.”','flee','depart','hide','fall','the letter of James'],
  ['Finish 1 John 4:8: “He that loveth not knoweth not God; for God is ___.”','love','light','holy','spirit','the letters of John'],
  ['Finish Hebrews 4:15: our high priest “was in all points tempted like as we are, yet without ___.”','sin','fear','fault','fall','the letter to the Hebrews'],
  ['Finish Jude 3: “earnestly contend for the ___ which was once delivered unto the saints.”','faith','gospel','truth','law','the letter of Jude']],
 [['Which letter did Paul write about a servant named Onesimus?','Philemon','Titus','Colossians','2 Timothy','the letter to Philemon'],
  ['In 1 Corinthians 15, the risen Lord Jesus Christ is called “the firstfruits of” whom?','Them that slept','The Gentiles','The twelve','The harvest of the earth','the resurrection of the dead'],
  ['Finish 2 Timothy 3:16: all scripture “is profitable for doctrine, for reproof, for correction, for ___.”','instruction in righteousness','the saving of the soul','the edifying of the church','wisdom and knowledge','the inspiration of scripture'],
  ['Finish 1 Corinthians 15:55: “O death, where is thy ___?”','sting','power','crown','terror','the resurrection of the dead'],
  ['Finish 1 Corinthians 15:52: “In a moment, in the twinkling of an eye, at the last ___.”','trump','day','hour','call','the resurrection of the dead'],
  ['Finish 1 Corinthians 15:26: “The last enemy that shall be destroyed is ___.”','death','sin','Satan','the grave','the resurrection of the dead'],
  ['Finish 2 Timothy 2:15: “a workman that needeth not to be ashamed, rightly ___ the word of truth.”','dividing','preaching','keeping','reading','the letters to Timothy'],
  ['Finish 2 Timothy 4:7: “I have fought a good fight, I have finished my course, I have ___.”','kept the faith','won the crown','preached the word','run the race','the letters to Timothy'],
  ['Where did Paul leave Titus to set in order the things that were wanting and ordain elders?','Crete','Cyprus','Ephesus','Corinth','the letter to Titus'],
  ['Where did Paul beseech Timothy to abide?','Ephesus','Crete','Rome','Philippi','the letters to Timothy'],
  ['Finish 2 Thessalonians 2:3: “that man of sin be revealed, the son of ___.”','perdition','Belial','darkness','wrath','the man of sin'],
  ['In Romans 11, into what tree are the Gentiles graffed?','An olive tree','A vine','A fig tree','A cedar','Romans 11'],
  ['Finish 1 Timothy 6:10: “the love of money is the root of all ___.”','evil','sin','sorrow','pride','the letters to Timothy'],
  ['Finish 2 Peter 1:21: “holy men of God spake as they were moved by the ___.”','Holy Ghost','angels','law','word','the inspiration of scripture'],
  ['In Revelation 13:18, what is the number of the beast?','Six hundred threescore and six','An hundred and forty and four thousand','Seven','A thousand','the book of Revelation'],
  ['Finish the name written in Revelation 19:16: “KING OF KINGS, AND ___.”','LORD OF LORDS','PRINCE OF PEACE','SON OF DAVID','ALPHA AND OMEGA','the book of Revelation'],
  ['Finish 1 Corinthians 12:20: “now are they many members, yet but one ___.”','body','church','spirit','faith','the body and its members'],
  ['Finish 2 Corinthians 12:9: “My grace is sufficient for thee: for my strength is made perfect in ___.”','weakness','faith','patience','trial','sufficient grace'],
  ['Finish Philippians 1:21: “For to me to live is Christ, and to die is ___.”','gain','rest','glory','peace','Philippians 1:21'],
  ['Finish Colossians 2:9: “in him dwelleth all the fulness of the ___ bodily.”','Godhead','Spirit','Father','glory','the fulness of the Godhead'],
  ['Paul asks Philemon to receive Onesimus “Not now as a servant, but above a servant, a ___.”','brother beloved','free man','fellow prisoner','son','the letter to Philemon']]
];
function bank(part,form){ // 13 grades × 3 questions for one assessment
  if(part==='math'){ if(!MATH_FORMS) buildMath(); return MATH_FORMS[form]; }
  return NT.map(g=>g.slice(form*3,form*3+3));
}

// one lesson per grade: [title, goal, steps]
const MATH_L=[
 ['Counting and Comparing','Count to 20, tell which number is more, and add small numbers.',['Count 20 objects aloud, then count backward from 10.','Lay out two groups of objects and say which has more.','Solve ten sums to 5 with objects, then write them.']],
 ['Addition and Subtraction to 20','Know addition and subtraction facts to 20 and read tens and ones.',['Make flash cards for the facts you missed and drill them twice today.','Build five two-digit numbers with bundles of ten and single sticks.','Write and solve 15 mixed problems to 20.']],
 ['Regrouping and Money','Add and subtract two-digit numbers with regrouping and count coins.',['Work 10 addition problems that carry a ten.','Work 10 subtraction problems that borrow a ten.','Count out five different amounts of coins under one dollar.']],
 ['Multiplication, Division, and Fractions','Know the times tables to 9, divide, and find equal fractions.',['Write the 6, 7, 8, and 9 times tables from memory; drill what you miss.','Turn 12 multiplication facts into division facts.','Fold paper to show that 1/2 = 2/4 = 3/6; write five more equal pairs.']],
 ['Larger Multiplication, Fractions, and Area','Multiply by two digits, add like fractions, and find area.',['Work 8 two-digit by two-digit multiplications; check by estimating.','Add and subtract 10 pairs of fractions with the same denominator.','Measure three rectangles at home and find the area of each.']],
 ['Fractions, Decimals, and Volume','Add unlike fractions, multiply decimals, and find volume.',['Find a common denominator and add 10 pairs of unlike fractions.','Multiply 10 decimal problems; place the decimal point by counting places.','Measure two boxes and find the volume of each.']],
 ['Ratios, Dividing Fractions, and Percent','Solve unit-price problems, divide fractions, and find a percent of a number.',['Find the unit price of five items, then the price of a different amount.','Divide 10 pairs of fractions by multiplying by the reciprocal.','Find 10%, 25%, and 50% of ten different numbers.']],
 ['Negative Numbers and Equations','Work with negative numbers and solve two-step equations.',['Use a number line to work 15 problems with negative numbers.','Solve 10 two-step equations; check each answer by substituting.','Work 5 sale-price problems with a percent discount.']],
 ['Slope, the Pythagorean Theorem, and Exponents','Find slope, use a² + b² = c², and apply the laws of exponents.',['Find the slope between 8 pairs of points; graph two of them.','Find the missing side of 8 right triangles.','Simplify 12 expressions using the product and quotient laws of exponents.']],
 ['Algebra: Systems, Factoring, and Inequalities','Solve systems of two equations, factor quadratics, and solve inequalities.',['Solve 6 systems, three by adding the equations and three by substitution.','Factor 10 quadratics of the form x² + bx + c; multiply back to check.','Solve and graph 8 inequalities on a number line.']],
 ['Geometry: Polygons, Circles, and Similar Figures','Find angle sums, areas of circles, and missing sides of similar figures.',['Use (n − 2) × 180° to find the angle sum of polygons with 3 to 10 sides.','Find the area and circumference of 6 circles.','Set up proportions to find missing sides in 6 pairs of similar triangles.']],
 ['Advanced Algebra: Quadratics, Logarithms, and Functions','Solve quadratic equations, evaluate logarithms, and compose functions.',['Solve 8 quadratics by factoring and by the quadratic formula.','Rewrite 10 logarithms as exponents and evaluate them.','Find f(g(x)) and g(f(x)) for 6 pairs of functions.']],
 ['Trigonometry, Limits, and Series','Know the trigonometric values, find simple limits, and sum arithmetic series.',['Draw the 30-60-90 and 45-45-90 triangles; memorize sin, cos, and tan of 30°, 45°, and 60°.','Find 8 limits by factoring and cancelling.','Find the nth term and the sum of 6 arithmetic series.']]
];
// one lesson per grade: [title, readings, memory verse, reference, steps]
const NT_L=[
 ['The Birth of the Lord Jesus Christ','Luke 2:1–20 and Matthew 2:1–12','For unto you is born this day in the city of David a Saviour, which is Christ the Lord.','Luke 2:11',['Hear the readings aloud and tell the story back in your own words.','Name the town, the mother, and who came to see the child.','Say the memory verse five times.']],
 ['His Baptism and His Miracles','Matthew 3:13–17 and Matthew 14:13–33','Suffer little children, and forbid them not, to come unto me: for of such is the kingdom of heaven.','Matthew 19:14',['Read both passages aloud.','Tell who baptized him, how the five thousand were fed, and what happened on the sea.','Draw one of the miracles and explain your picture.']],
 ['The Cross and the Empty Tomb','Luke 19:1–10, Luke 23:33–49, and Luke 24:1–12','He is not here: for he is risen, as he said. Come, see the place where the Lord lay.','Matthew 28:6',['Read the three passages.','Tell the story of Zacchaeus, then tell what happened at the cross and on the third day.','Write the memory verse from memory.']],
 ['The Gospels, the Twelve, and the Parables','Matthew 10:1–4, Matthew 26:14–16, and Luke 10:25–37','And as ye would that men should do to you, do ye also to them likewise.','Luke 6:31',['Write the names of the four Gospels in order and the names of the twelve apostles.','Read the parable of the good Samaritan and tell who was the neighbour.','Tell how one of the twelve betrayed the Lord, and for what price.']],
 ['Peter, John 3:16, and Pentecost','Luke 22:54–62, John 3:1–21, and Acts 2:1–41','For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.','John 3:16',['Read the three passages.','Tell how Peter denied the Lord and how the same Peter preached at Pentecost.','Write John 3:16 from memory.']],
 ['Stephen, Paul, and the Sermon on the Mount','Acts 6:8–7:60, Acts 9:1–22, and Matthew 5','But ye shall receive power, after that the Holy Ghost is come upon you: and ye shall be witnesses unto me both in Jerusalem, and in all Judaea, and in Samaria, and unto the uttermost part of the earth.','Acts 1:8',['Read the passages and write three sentences about Stephen and three about Saul.','List the Beatitudes from Matthew 5.','Find where the Sermon on the Mount begins and ends.']],
 ['Acts, the Fruit of the Spirit, and Lazarus','Acts 1:1–11, Galatians 5:16–26, and John 11:1–45','But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith, Meekness, temperance: against such there is no law.','Galatians 5:22–23',['Read the passages; note who wrote Acts and to whom.','Write the nine parts of the fruit of the Spirit from memory.','Tell the account of Lazarus in order.']],
 ['Faith, the Trial, and the Revelation','Hebrews 11, John 18:28–19:16, and Revelation 1','Now faith is the substance of things hoped for, the evidence of things not seen.','Hebrews 11:1',['Read Hebrews 11 and list ten people named for their faith.','Read the trial and write what Pilate said and did.','Read Revelation 1 and note who wrote it and where he was.']],
 ['Grace, the Gentiles, and Charity','Ephesians 2, Acts 10, and 1 Corinthians 13','For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.','Ephesians 2:8–9',['Read Ephesians 2 and explain verses 8 and 9 in writing.','Read Acts 10 and tell what happened at the house of Cornelius.','Read 1 Corinthians 13 and list what charity does and does not do.']],
 ['Romans, the New Birth, and the First Journey','Romans 3, John 3:1–21, and Acts 13–14','For the wages of sin is death; but the gift of God is eternal life through Jesus Christ our Lord.','Romans 6:23',['Read Romans 3 and outline its argument in five points.','Explain in a paragraph what “Ye must be born again” means from John 3.','Trace Paul and Barnabas through Acts 13–14 and list the cities.']],
 ['Antioch, the Seven Churches, and the Armour of God','Acts 11:19–30, Revelation 2–3, and Ephesians 6:10–20','Put on the whole armour of God, that ye may be able to stand against the wiles of the devil.','Ephesians 6:11',['Read Acts 11:19–30 and note what first happened at Antioch.','Make a chart of the seven churches: what is praised and what is rebuked.','List each piece of the armour of God and what it stands for.']],
 ['Hebrews, James, and the Council at Jerusalem','Hebrews 7, James 2, and Acts 15','For as the body without the spirit is dead, so faith without works is dead also.','James 2:26',['Read Hebrews 7 and explain the order of Melchisedec in a paragraph.','Read James 2 and explain how faith and works go together.','Read Acts 15 and write the question, the debate, and the decision.']],
 ['Philemon, the Resurrection, and the Scripture','Philemon, 1 Corinthians 15, and 2 Timothy 3','All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness:','2 Timothy 3:16',['Read Philemon and explain what Paul asks concerning Onesimus.','Read 1 Corinthians 15 and outline its teaching on the resurrection.','Read 2 Timothy 3 and write what scripture is profitable for.']]
];
// courses that have their own page so far: id → page (e.g. 'math-5':'tlo-math-5.html')
const COURSES_BUILT={};

/* ---- scoring: everything is worked out here from one short record of right and wrong answers ----
   record: {n:name, a:age, f:assessment 0–6, s:started, t:finished, m:mathematics, k:New Testament}
   m and k are 39 characters, three for each grade: 1 right, 0 wrong, - not reached */
function gradeName(l){ return l<0?'Beginning (Before Kindergarten)':GRADES[l]; }
function scorePart(str){
  let earned=0,total=0,level=-1,miss=0,open=true; const rows=[];
  for(let g=0;g<13;g++){ const w=1+g*0.25, t=str.substr(g*3,3); total+=3*w;
    if(t.indexOf('-')>=0){ rows.push(null); continue; }
    const c=(t.match(/1/g)||[]).length; earned+=c*w; rows.push(c);
    if(open){ if(c>=2) level=g; else if(++miss>=2) open=false; } }
  return {score:Math.round(3300*earned/total/10)*10, level, rows};
}
function planPart(part,str,form,res){ // six lessons: grades with something missed first, then review, then the next grade up
  const B=bank(part,form), L=part==='math'?MATH_L:NT_L, out=[];
  const add=(g,kind)=>out.push({id:part+'-'+g, part, g, kind, grade:GRADES[g], title:L[g][0],
    subject:part==='math'?'Mathematics':'King James New Testament',
    missed:kind==='Study'?B[g].filter((q,i)=>str[g*3+i]==='0').map(q=>q[5]):[], page:COURSES_BUILT[part+'-'+g]||null});
  for(let g=0;g<13&&out.length<6;g++){ const c=res.rows[g]; if(c!==null&&c<3) add(g,'Study'); }
  for(let g=12;g>=0&&out.length<6;g--){ if(res.rows[g]!==null&&!out.some(o=>o.g===g)) add(g,'Review'); }
  for(let g=0;g<13&&out.length<6;g++){ if(!out.some(o=>o.g===g)) add(g,'New Material'); }
  return out;
}
function analyze(rec){
  const m=scorePart(rec.m), n=scorePart(rec.k);
  return {m, n, mPlan:planPart('math',rec.m,rec.f,m), nPlan:planPart('nt',rec.k,rec.f,n)};
}
const fmtDate=(t,o)=>new Date(t).toLocaleDateString('en-US',o||{year:'numeric',month:'long',day:'numeric'});
// the results as data, with the request for the courses, video explainers and knowledge checks the student needs
function courseRequest(rec){
  const A=analyze(rec), seen={}, courses=[];
  for(let i=0;i<6;i++){ [A.mPlan[i],A.nPlan[i]].forEach(c=>{ if(!seen[c.id]){ seen[c.id]=1; courses.push(c); } }); }
  const need=courses.filter(c=>!c.page);
  const data={homeschool:'These Little Ones Homeschool', student:rec.n, age:rec.a, assessment:(rec.f+1)+' of '+FORMS, date:fmtDate(rec.t),
    mathematics:{score:A.m.score, gradeLevel:gradeName(A.m.level), correctByGrade:A.m.rows},
    newTestament:{score:A.n.score, gradeLevel:gradeName(A.n.level), correctByGrade:A.n.rows},
    coursesNeeded:courses.map(c=>({id:c.id, subject:c.subject, grade:c.grade, title:c.title, kind:c.kind, needsStudy:c.missed, built:!!c.page}))};
  let t='THESE LITTLE ONES HOMESCHOOL — COURSE REQUEST\n'+
    'Student: '+rec.n+', age '+rec.a+' · Assessment '+(rec.f+1)+' of '+FORMS+' · '+fmtDate(rec.t)+'\n'+
    'Mathematics: '+A.m.score+' of 3300 · Grade Level: '+gradeName(A.m.level)+'\n'+
    'King James New Testament: '+A.n.score+' of 3300 · Grade Level: '+gradeName(A.n.level)+'\n\nCOURSES NEEDED\n';
  courses.forEach((c,i)=>{ t+=(i+1)+'. ['+c.id+'] '+c.subject+' — '+c.grade+' — '+c.title+' ('+c.kind+')'+(c.page?' — already built':'')+(c.missed.length?'\n   Needs study: '+c.missed.join('; '):'')+'\n'; });
  t+='\nREQUEST\nFor These Little Ones Homeschool on the School of The Prophets site, build each course above that is not already built'+
    (need.length?' ('+need.map(c=>c.id).join(', ')+')':'')+'. For each course: lessons at the grade shown that teach the “needs study” topics first, a video explainer for every lesson, '+
    'and a knowledge check after every lesson. New Testament courses use the King James Version of the Holy Bible. Then list each course page in COURSES_BUILT in homeschool-data.js.\n\nDATA\n'+JSON.stringify(data);
  return {text:t, data, courses};
}

/* ---- records kept on this device ---- */
const KEY='tlo-homeschool-v2', OLD='sotp-assessment-v1';
const keyOf=(name,age)=>name.trim().replace(/\s+/g,' ').toLowerCase()+'|'+age;
function toStr(ans,stop){ let s=''; for(let g=0;g<13;g++) for(let i=0;i<3;i++) s+=(g<stop&&ans[g])?(ans[g][i]?'1':'0'):'-'; return s; }
function load(){
  let st=null; try{ st=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
  if(!st) st={v:2,students:{},active:null,view:null};
  try{ const o=JSON.parse(localStorage.getItem(OLD)||'null'); // the first version kept one student only
    if(o&&o.name){ const k=keyOf(o.name,o.age); const s=st.students[k]||(st.students[k]={name:o.name,age:o.age,attempts:[],cur:null});
      if(o.done){ if(!s.attempts.length) s.attempts.push({n:o.name,a:o.age,f:0,s:o.started,t:o.finished,m:toStr(o.ans.math,o.stop.math),k:toStr(o.ans.nt,o.stop.nt)}); }
      else if(!s.cur){ s.cur={f:0,s:o.started,sid:o.sid,token:o.token,part:o.part,g:o.g,q:o.q,order:o.order,ans:o.ans,stop:o.stop,between:!!o.between}; st.active=k; }
      localStorage.removeItem(OLD); localStorage.setItem(KEY,JSON.stringify(st)); } }catch(e){}
  return st;
}
function save(st){ try{ localStorage.setItem(KEY,JSON.stringify(st)); }catch(e){} }
function nextOpen(s){ const a=s.attempts; return a.length?a[a.length-1].t+WAIT_DAYS*86400000:0; }
const enc=rec=>btoa(unescape(encodeURIComponent(JSON.stringify(rec)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function dec(s){ try{ s=s.replace(/-/g,'+').replace(/_/g,'/'); const r=JSON.parse(decodeURIComponent(escape(atob(s))));
  return (r&&typeof r.n==='string'&&/^[01-]{39}$/.test(r.m)&&/^[01-]{39}$/.test(r.k)&&r.f>=0&&r.f<FORMS)?r:null; }catch(e){ return null; } }

const TLO={GRADES,FORMS,WAIT_DAYS,bank,MATH_L,NT_L,COURSES_BUILT,gradeName,analyze,courseRequest,fmtDate,keyOf,toStr,load,save,nextOpen,enc,dec};
if(typeof window!=='undefined') window.TLO=TLO;
if(typeof module!=='undefined') module.exports=TLO;
})();

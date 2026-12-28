// La pregunta de la semana: una de estas cien, y cada lunes la siguiente. Al llegar a la última, vuelve a empezar.
// Cada línea: español, inglés, alemán. Los diez temas van mezclados.
{
const P=[
  ["¿Eres la misma persona que hace diez años?", "Are you the same person you were ten years ago?", "Bist du noch der Mensch, der du vor zehn Jahren warst?"],
  ["¿Quieres lo que quieres o lo que te han enseñado a querer?", "Do you want what you want, or what you were taught to want?", "Willst du, was du willst, oder was man dich zu wollen gelehrt hat?"],
  ["¿Cómo sabes que ahora mismo no estás soñando?", "How do you know you are not dreaming right now?", "Woher weißt du, dass du gerade nicht träumst?"],
  ["¿Harías lo correcto si nadie fuera a enterarse?", "Would you do the right thing if nobody would ever know?", "Würdest du das Richtige tun, wenn es nie jemand erführe?"],
  ["¿Quieres a alguien por cómo es o por cómo te hace sentir?", "Do you love someone for who they are or for how they make you feel?", "Liebst du jemanden dafür, wie er ist, oder dafür, wie du dich bei ihm fühlst?"],
  ["¿Vivirías en una simulación donde siempre fueras feliz?", "Would you live in a simulation where you were always happy?", "Würdest du in einer Simulation leben, in der du immer glücklich wärst?"],
  ["¿Tratar a todos igual es ser justo?", "Is treating everyone the same being fair?", "Ist es gerecht, alle gleich zu behandeln?"],
  ["¿Por qué hay algo en lugar de nada?", "Why is there something rather than nothing?", "Warum gibt es etwas und nicht nichts?"],
  ["¿Algo es bello porque te gusta o te gusta porque es bello?", "Is it beautiful because you like it, or do you like it because it is beautiful?", "Ist etwas schön, weil es dir gefällt, oder gefällt es dir, weil es schön ist?"],
  ["¿Puede pensar una máquina?", "Can a machine think?", "Kann eine Maschine denken?"],
  ["¿Eres un cuerpo o tienes un cuerpo?", "Are you a body, or do you have a body?", "Bist du ein Körper oder hast du einen Körper?"],
  ["¿Puedes elegir lo que deseas?", "Can you choose what you desire?", "Kannst du wählen, was du begehrst?"],
  ["¿Puede ser verdad algo que nadie cree?", "Can something be true if nobody believes it?", "Kann etwas wahr sein, das niemand glaubt?"],
  ["¿Es malo pensar algo malo?", "Is it bad to think something bad?", "Ist es böse, etwas Böses zu denken?"],
  ["¿Se elige a quién se quiere?", "Do we choose whom we love?", "Sucht man sich aus, wen man liebt?"],
  ["¿Querrías vivir para siempre?", "Would you want to live forever?", "Würdest du ewig leben wollen?"],
  ["¿Hay que obedecer una ley injusta?", "Must we obey an unjust law?", "Muss man ein ungerechtes Gesetz befolgen?"],
  ["¿Existe el pasado?", "Does the past exist?", "Existiert die Vergangenheit?"],
  ["¿Puede ser arte algo feo?", "Can something ugly be art?", "Kann etwas Hässliches Kunst sein?"],
  ["Si una IA dijera que sufre, ¿la creerías?", "If an AI said it was suffering, would you believe it?", "Würdest du einer KI glauben, wenn sie sagte, dass sie leidet?"],
  ["Si perdieras la memoria, ¿seguirías siendo tú?", "If you lost your memory, would you still be you?", "Wärst du ohne deine Erinnerungen noch du?"],
  ["Si alguien pudiera predecir todo lo que harás, ¿serías libre?", "If someone could predict everything you will do, would you be free?", "Wärst du frei, wenn jemand alles vorhersagen könnte, was du tust?"],
  ["¿Es mejor una verdad que duele o una mentira que consuela?", "Which is better: a truth that hurts or a lie that comforts?", "Was ist besser: eine Wahrheit, die wehtut, oder eine Lüge, die tröstet?"],
  ["¿Hay mentiras buenas?", "Are there good lies?", "Gibt es gute Lügen?"],
  ["¿Un amigo debe decirte siempre la verdad?", "Should a friend always tell you the truth?", "Muss ein Freund dir immer die Wahrheit sagen?"],
  ["¿Se puede ser feliz sin saberlo?", "Can you be happy without knowing it?", "Kann man glücklich sein, ohne es zu wissen?"],
  ["¿Puede equivocarse la mayoría?", "Can the majority be wrong?", "Kann sich die Mehrheit irren?"],
  ["¿El futuro ya está escrito?", "Is the future already written?", "Steht die Zukunft schon fest?"],
  ["¿Quién decide qué es arte?", "Who decides what art is?", "Wer entscheidet, was Kunst ist?"],
  ["¿Eres tú quien aparece en tus redes?", "Is that really you on your social media?", "Bist das wirklich du in deinen sozialen Netzwerken?"],
  ["¿Quién eres cuando nadie te mira?", "Who are you when nobody is watching?", "Wer bist du, wenn niemand zusieht?"],
  ["¿Es más libre quien tiene más opciones?", "Are you freer if you have more options?", "Ist freier, wer mehr Möglichkeiten hat?"],
  ["¿Hay algo de lo que no puedas dudar?", "Is there anything you cannot doubt?", "Gibt es etwas, woran du nicht zweifeln kannst?"],
  ["Si ayudas para sentirte bien, ¿sigue siendo generosidad?", "If you help in order to feel good, is it still generosity?", "Ist es noch großzügig, wenn du hilfst, um dich gut zu fühlen?"],
  ["¿Puedes saber lo que siente otra persona?", "Can you know what another person feels?", "Kannst du wissen, was ein anderer Mensch fühlt?"],
  ["¿La vida tiene sentido o se lo damos?", "Does life have meaning, or do we give it one?", "Hat das Leben einen Sinn oder geben wir ihm einen?"],
  ["¿Merecemos el talento con el que nacemos?", "Do we deserve the talent we are born with?", "Verdienen wir das Talent, mit dem wir geboren werden?"],
  ["Si cambias todas las piezas de un barco, ¿es el mismo barco?", "If you replace every part of a ship, is it the same ship?", "Ist es noch dasselbe Schiff, wenn du alle Teile austauschst?"],
  ["¿Puedes pensar algo que no sabes decir?", "Can you think something you cannot say?", "Kannst du etwas denken, das du nicht sagen kannst?"],
  ["Si una máquina lo hace por ti, ¿lo has hecho tú?", "If a machine does it for you, did you do it?", "Hast du es getan, wenn eine Maschine es für dich tut?"],
  ["¿Te conoces mejor tú o te conocen mejor los demás?", "Who knows you better: you or other people?", "Wer kennt dich besser: du selbst oder die anderen?"],
  ["¿No elegir también es elegir?", "Is not choosing also a choice?", "Ist nicht wählen auch eine Wahl?"],
  ["¿Ves el mismo rojo que yo?", "Do you see the same red as I do?", "Siehst du dasselbe Rot wie ich?"],
  ["¿Puede una buena persona hacer algo terrible?", "Can a good person do something terrible?", "Kann ein guter Mensch etwas Schreckliches tun?"],
  ["¿Se puede querer a alguien sin conocerlo?", "Can you love someone without knowing them?", "Kann man jemanden lieben, ohne ihn zu kennen?"],
  ["¿Es mejor desear algo que tenerlo?", "Is it better to want something than to have it?", "Ist es besser, etwas zu wünschen, als es zu haben?"],
  ["¿Qué hace que algo sea tuyo?", "What makes something yours?", "Was macht etwas zu deinem Eigentum?"],
  ["¿Los números se descubren o se inventan?", "Are numbers discovered or invented?", "Werden Zahlen entdeckt oder erfunden?"],
  ["¿Por qué nos gusta la música triste?", "Why do we like sad music?", "Warum mögen wir traurige Musik?"],
  ["¿Se puede ser amigo de una máquina?", "Can you be friends with a machine?", "Kann man mit einer Maschine befreundet sein?"],
  ["¿Cuánto de ti has elegido tú?", "How much of yourself did you choose?", "Wie viel von dir hast du selbst gewählt?"],
  ["¿Se puede obligar a alguien a ser libre?", "Can you force someone to be free?", "Kann man jemanden zwingen, frei zu sein?"],
  ["¿Cuántas de tus ideas son tuyas?", "How many of your ideas are your own?", "Wie viele deiner Ideen sind deine eigenen?"],
  ["¿Está bien sacrificar a uno para salvar a cinco?", "Is it right to sacrifice one to save five?", "Ist es richtig, einen zu opfern, um fünf zu retten?"],
  ["¿Se puede estar solo entre mucha gente?", "Can you be alone in a crowd?", "Kann man unter vielen Menschen allein sein?"],
  ["¿Hace falta sufrir para aprender?", "Do we have to suffer to learn?", "Muss man leiden, um zu lernen?"],
  ["¿Castigar arregla algo?", "Does punishment fix anything?", "Macht Strafe irgendetwas wieder gut?"],
  ["¿Pudo el tiempo tener un principio?", "Could time have had a beginning?", "Kann die Zeit einen Anfang gehabt haben?"],
  ["¿Una copia perfecta vale lo mismo que el original?", "Is a perfect copy worth as much as the original?", "Ist eine perfekte Kopie so viel wert wie das Original?"],
  ["¿Vale más una persona que un animal?", "Is a person worth more than an animal?", "Ist ein Mensch mehr wert als ein Tier?"],
  ["Una copia exacta de ti, ¿serías tú?", "Would an exact copy of you be you?", "Wäre eine exakte Kopie von dir du?"],
  ["¿Tienes la culpa de lo que haces sin querer?", "Are you to blame for what you do by accident?", "Bist du schuld an dem, was du aus Versehen tust?"],
  ["¿Saber mucho es lo mismo que comprender?", "Is knowing a lot the same as understanding?", "Ist viel wissen dasselbe wie verstehen?"],
  ["Si todo el mundo lo hace, ¿deja de estar mal?", "If everyone does it, does it stop being wrong?", "Ist es nicht mehr falsch, wenn alle es tun?"],
  ["¿Qué le debes a un desconocido?", "What do you owe a stranger?", "Was schuldest du einem Fremden?"],
  ["¿Cuánto es suficiente?", "How much is enough?", "Wie viel ist genug?"],
  ["¿Qué normas pondrías si no supieras quién te va a tocar ser?", "What rules would you make if you did not know who you were going to be?", "Welche Regeln würdest du aufstellen, wenn du nicht wüsstest, wer du sein wirst?"],
  ["¿Es real lo que solo existe en tu cabeza?", "Is something real if it only exists in your head?", "Ist wirklich, was nur in deinem Kopf existiert?"],
  ["¿Se puede admirar la obra y despreciar al autor?", "Can you admire the work and despise its author?", "Kann man das Werk bewundern und den Autor verachten?"],
  ["¿Puede ser cruel un animal?", "Can an animal be cruel?", "Kann ein Tier grausam sein?"],
  ["¿Serías otra persona con otro nombre?", "Would you be someone else with another name?", "Wärst du mit einem anderen Namen jemand anderes?"],
  ["¿Prefieres ser libre o estar a salvo?", "Would you rather be free or safe?", "Wärst du lieber frei oder in Sicherheit?"],
  ["¿Qué tendría que pasar para que cambiaras de opinión?", "What would it take to change your mind?", "Was müsste geschehen, damit du deine Meinung änderst?"],
  ["¿Se puede perdonar todo?", "Can everything be forgiven?", "Kann man alles verzeihen?"],
  ["¿Los celos demuestran amor?", "Does jealousy prove love?", "Ist Eifersucht ein Beweis für Liebe?"],
  ["¿Qué se pierde cuando se pierde el tiempo?", "What is lost when you waste time?", "Was verliert man, wenn man Zeit verliert?"],
  ["¿Hay algo que no debería poder comprarse?", "Is there anything that should not be for sale?", "Gibt es etwas, das man nicht kaufen können sollte?"],
  ["¿Existe la casualidad?", "Is there such a thing as chance?", "Gibt es Zufall?"],
  ["¿Se puede decir algo sin decir nada?", "Can you say something without saying anything?", "Kann man etwas sagen, ohne etwas zu sagen?"],
  ["¿Debería tener derechos un árbol?", "Should a tree have rights?", "Sollte ein Baum Rechte haben?"],
  ["¿Es posible engañarse a uno mismo?", "Can you deceive yourself?", "Kann man sich selbst täuschen?"],
  ["¿Una costumbre es una decisión?", "Is a habit a decision?", "Ist eine Gewohnheit eine Entscheidung?"],
  ["¿Todas las opiniones merecen respeto?", "Do all opinions deserve respect?", "Verdienen alle Meinungen Respekt?"],
  ["¿Cuentan más las intenciones o las consecuencias?", "What counts more: intentions or consequences?", "Was zählt mehr: die Absichten oder die Folgen?"],
  ["¿Serías alguien si no hubiera nadie más?", "Would you be someone if there were no one else?", "Wärst du jemand, wenn es sonst niemanden gäbe?"],
  ["¿Una vida feliz es una vida buena?", "Is a happy life a good life?", "Ist ein glückliches Leben ein gutes Leben?"],
  ["¿Hay que tolerar a los intolerantes?", "Should we tolerate the intolerant?", "Muss man Intolerante tolerieren?"],
  ["¿Un agujero es algo o la falta de algo?", "Is a hole something, or the lack of something?", "Ist ein Loch etwas oder das Fehlen von etwas?"],
  ["¿Hay cosas de las que no se debe hacer broma?", "Are there things we should not joke about?", "Gibt es Dinge, über die man keine Witze machen darf?"],
  ["¿Hay que inventar todo lo que se puede inventar?", "Should we invent everything that can be invented?", "Soll man alles erfinden, was man erfinden kann?"],
  ["¿Dónde acabas tú y empieza el mundo?", "Where do you end and the world begin?", "Wo hörst du auf und wo beginnt die Welt?"],
  ["¿Somos responsables de lo que dejamos de hacer?", "Are we responsible for what we fail to do?", "Sind wir verantwortlich für das, was wir nicht tun?"],
  ["¿Hay cosas que nunca podremos saber?", "Are there things we can never know?", "Gibt es Dinge, die wir nie wissen können?"],
  ["¿Nacemos buenos o aprendemos a serlo?", "Are we born good, or do we learn to be?", "Werden wir gut geboren oder lernen wir es?"],
  ["¿Cuánto puede cambiar un amigo sin dejar de serlo?", "How much can a friend change and still be your friend?", "Wie sehr kann sich ein Freund verändern und doch dein Freund bleiben?"],
  ["¿Importará dentro de mil años lo que haces hoy?", "Will what you do today matter in a thousand years?", "Wird in tausend Jahren wichtig sein, was du heute tust?"],
  ["¿Les debemos algo a quienes aún no han nacido?", "Do we owe anything to those not yet born?", "Schulden wir denen etwas, die noch nicht geboren sind?"],
  ["¿Cuántos granos de arena hacen un montón?", "How many grains of sand make a heap?", "Wie viele Sandkörner ergeben einen Haufen?"],
  ["¿Por qué lloramos por personajes que no existen?", "Why do we cry for characters who do not exist?", "Warum weinen wir um Figuren, die es nicht gibt?"],
  ["¿Qué nos hace humanos?", "What makes us human?", "Was macht uns menschlich?"]
];
const q=document.getElementById('cuestion'),h=new Date();
// Semanas enteras desde el lunes 28 de diciembre de 2026, con la fecha de quien mira
const semana=Math.floor((Date.UTC(h.getFullYear(),h.getMonth(),h.getDate())-Date.UTC(2026,11,28))/6048e5);
const deHoy=P[(semana%P.length+P.length)%P.length];
const responde=document.getElementById('responde'),comparte=document.getElementById('comparte'),correo=responde.getAttribute('href'),enlace='https://manueldefilosofia.com/#pregunta';
const i=()=>({es:0,en:1,de:2}[document.documentElement.lang]);
const ASUNTO=['La pregunta de la semana','Question of the week','Die Frage der Woche'],COMPARTIR=['Compartir','Share','Teilen'],COPIADO=['Enlace copiado','Link copied','Link kopiert'];
let aviso;
const pon=()=>{
  const p=deHoy[i()];
  q.innerHTML=p.split(' ').map(w=>`<b>${w}</b>`).join(' ');
  responde.href=`${correo}?subject=${encodeURIComponent(ASUNTO[i()])}&body=${encodeURIComponent(p+'\r\n\r\n')}`;
  clearTimeout(aviso);comparte.textContent=COMPARTIR[i()];
};
pon();addEventListener('idioma',pon);
// Copia la pregunta con su enlace; si el navegador no deja usar el portapapeles, con el método antiguo
const copia=async t=>{
  try{await navigator.clipboard.writeText(t);return true}catch{}
  const c=document.createElement('textarea');c.value=t;c.readOnly=true;c.style.cssText='position:fixed;top:0;opacity:0';
  document.body.append(c);c.select();
  let bien=false;try{bien=document.execCommand('copy')}catch{}
  c.remove();comparte.focus({preventScroll:true});return bien;
};
// Menú de compartir del móvil o del ordenador; donde no lo hay, copia
comparte.onclick=async()=>{
  const p=deHoy[i()];
  if(navigator.share)try{await navigator.share({title:ASUNTO[i()],text:p,url:enlace});return}catch(e){if(e.name==='AbortError')return}
  comparte.textContent=await copia(`${p} ${enlace}`)?COPIADO[i()]:'manueldefilosofia.com';
  clearTimeout(aviso);aviso=setTimeout(()=>comparte.textContent=COMPARTIR[i()],2400);
};
// Quien llega con el enlace compartido ve la pregunta ya escrita, sin tener que bajar
if(location.hash==='#pregunta')addEventListener('load',()=>{const s=document.getElementById('pregunta'),r=s.getBoundingClientRect();scrollTo({top:r.top+scrollY+r.height-innerHeight,behavior:'instant'})});
}

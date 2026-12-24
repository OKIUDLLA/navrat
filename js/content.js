// Texty obrazovky Info. Každé číslo musí mít oporu v docs/analyza.md.
const src = (doi, text) => `<a href="https://doi.org/${doi}" target="_blank" rel="noopener">${text}</a>`;

export const INFO = [
  ['Co plošina umí a co ne', `
    <p>Samotné vibrace váhu ani tuk znatelně nesnižují. Ukázal to souhrn 20 studií s 585 lidmi (${src('10.1038/s41366-025-01894-3', 'Gou 2025')}). Zpátky do formy tě vrátí posilování, chůze, jídlo a spánek. Plošina je příjemný doplněk.</p>
    <p>Po porodu ji zkoušelo jen pár malých studií. U 52 žen s bolestí pánve vibrace přidané ke cvičení zlepšily chůzi, bolest ale víc než cvičení samotné nesnížily (${src('10.1177/10538127251380076', 'Li 2026')}). Používaly jinou frekvenci, než má tvoje plošina.</p>
    <p>U 45 žen s únikem moči vibrace nepřidaly nic navíc k tréninku pánevního dna (${src('10.1007/s00192-026-06988-8', 'Yasar 2026')}).</p>`],
  ['Kdy po porodu začít', `
    <p>Žádná lékařská směrnice neříká, kdy se po porodu smí na vibrační plošinu. Hranice 6 týdnů, po císařském řezu 12 týdnů, je opatrná volba této aplikace. Rozhoduje tvůj gynekolog nebo fyzioterapeut.</p>
    <p>Pohyb obecně směrnice doporučuje: postupně aspoň 120 minut týdně ve čtyřech a více dnech a pánevní dno každý den. Přidávat se má až po zhojení a jen když nesílí krvácení (${src('10.1136/bjsports-2025-109785', 'kanadská směrnice 2025')}).</p>`],
  ['Pravidla pro HMS SVP01', `
    <ul>
      <li>Ruční režim: tlačítkem MODE najdi na displeji MA, čas nastav TIME, spusť START. Rychlost ukazuje okénko SPEED.</li>
      <li>Kolena vždy pokrčená, nohy blízko u sebe. Široký postoj znamená silnější kmit.</li>
      <li>Pevná opěrka na dosah ruky. Pevné boty nebo bosky, ne ponožky.</li>
      <li>Nikdy s miminkem v náručí ani v nosítku. Děti a zvířata mimo dosah.</li>
      <li>Ne hned po jídle a pití. Výrobce ji nedoporučuje ani při menstruaci.</li>
      <li>Vynech programy P7 až P9, kliky na desce, sezení na desce a stoj na jedné noze.</li>
      <li>Po cvičení ji vypni a odpoj ze zásuvky.</li>
    </ul>
    <p>Pokrčená kolena výrazně tlumí otřesy, které dojdou do hlavy (${src('10.1016/j.jsams.2013.01.004', 'Muir 2013')}). Delší čas ani vyšší rychlost neznamenají lepší výsledek.</p>`],
  ['Pánevní dno a břicho', `
    <p>Trénink pánevního dna snižuje pravděpodobnost úniku moči. Obvyklá dávka je 10 dlouhých stahů do 10 vteřin a 10 rychlých, nejlépe třikrát denně (<a href="https://bcuhb.nhs.wales/health-advice/best-start/pelvic-floor-exercises/" target="_blank" rel="noopener">NHS Wales</a>).</p>
    <p>Rozestup břišních svalů po porodu je běžný. Důkazy, který cvik ho spraví, jsou zatím velmi slabé (${src('10.1016/j.bjpt.2021.06.006', 'Gluppe 2021')}). Když se břicho při cviku vyklene do stříšky, zvol lehčí variantu.</p>
    <p>Únik moči, tlak nebo tíha v pánvi nejsou něco, co musíš vydržet. Fyzioterapeut pánevního dna s nimi umí pomoct.</p>`],
  ['Váha, jídlo a kojení', `
    <p>Nespěchej. U 40 kojících žen s nadváhou neovlivnil úbytek kolem 0,5 kg týdně růst dětí (${src('10.1056/NEJM200002173420701', 'Lovelady 2000')}). Rychlejší tempo aplikace nedoporučuje.</p>
    <p>Kojení samo spotřebuje asi 450 až 500 kcal denně. Aplikace proto kalorie nepočítá a hladovění nenavrhuje. Jez pravidelně, ke každému jídlu bílkovinu a zeleninu, a měj po ruce vodu.</p>
    <p>Cvičení podle směrnice nezhoršuje kvalitu ani množství mléka. Pohodlnější je nejdřív nakojit a vzít si pevnou podprsenku. Přímo vibrace při kojení nikdo pořádně nezkoumal.</p>`],
  ['Když je ti smutno', `
    <p>Smutek, úzkost nebo prázdno, které trvají déle než dva týdny, patří k lékaři. Stává se to mnoha mámám a dá se to léčit.</p>
    <p>Linka první psychické pomoci je zdarma a nonstop na čísle <a href="tel:116123">116 123</a>. Při myšlenkách, že ublížíš sobě nebo miminku, volej <a href="tel:155">155</a>.</p>`],
];

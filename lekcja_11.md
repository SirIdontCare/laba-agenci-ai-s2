# Lekcja 11 — Agent staje się produktem

Twój agent działa i jest zabezpieczony. Dziś dostaje to, co odróżnia projekt z kursu od produktu: stronę powitalną, panel z wykresami użycia i dopracowany wygląd pod publicznym adresem.

**Na koniec zajęć wrzucasz na czat kursu link do swojej aplikacji** — taki, który po wklejeniu pokazuje podgląd z obrazkiem.

## Jak pracujemy

Każdy warsztat ma trzy poziomy. **Poziom wybierasz sam i możesz go zmieniać między warsztatami.**

| Poziom | Dla kogo | Co to znaczy |
|---|---|---|
| 🟢 **Minimum** | dla każdego | To wystarczy, żeby zaliczyć warsztat i iść dalej. |
| 🔵 **Standard** | gdy minimum działa i zostało kilka minut | Ta sama funkcja, tylko dopracowana. |
| 🟣 **Dla szybkich** | gdy standard działa | To samo na Twoim własnym temacie. |

Zasady:

- Zrobione minimum = warsztat zaliczony. Nikt nie zostaje w tyle, jeśli ma minimum.
- Każdy poziom to **jeden prompt** — kopiujesz go do asystenta (Codex albo Claude Code) i czekasz na wynik.
- Coś nie działa dłużej niż 3 minuty? Skopiuj treść błędu do asystenta i napisz: „Napraw ten błąd”. Jeśli dalej nie działa — podnieś rękę.

## Przed startem (5 minut)

**Twoja aplikacja z lekcji 10 działa?** Uruchom ją (`npm run dev`, w Windows PowerShell `npm.cmd run dev`), zaloguj się, napisz „Cześć”. Jeśli dostajesz odpowiedź — przejdź do kroku 0.

**Nie działa albo jej nie masz?** Nie naprawiaj jej teraz. Weź gotowy projekt w stanie „po lekcji 10”:

1. W terminalu wpisz: `git clone https://github.com/SirIdontCare/laba-agenci-ai-s2.git`
2. Skopiuj z pobranego repozytorium folder `starter_lekcja_11` w wybrane miejsce na dysku i otwórz terminal w tym folderze.
3. Wpisz `npm install` (Windows PowerShell: `npm.cmd install`).
4. Skopiuj do tego folderu swój plik `.env.local` z poprzedniego projektu. Nie masz go? Skopiuj `.env.example` jako `.env.local` i uzupełnij wartości.
5. Wpisz `npm run dev` i otwórz http://localhost:3000.

**Sprawdź jeszcze dwie rzeczy:**

- Znasz publiczny adres swojej aplikacji na Vercel (kończy się na `.vercel.app`). Będzie potrzebny w warsztacie 3.
- W `.env.local` masz zmienną `ADMIN_EMAILS` ze swoim adresem e-mail (z lekcji 10). Dzisiejszy panel korzysta z tej samej zasady.

### Krok 0 — jeden prompt na początek

Otwórz asystenta w folderze aplikacji i wklej to **raz**. Kolejne prompty wklejaj w tej samej rozmowie.

```text
Dziś zamieniamy tę aplikację w produkt: strona powitalna, panel z wykresami, wygląd.
Zanim cokolwiek zmienisz:

1. Przeczytaj package.json i AGENTS.md. Nie pisz kodu z pamięci — sposób użycia funkcji
   i nazwy plików specjalnych sprawdzaj w node_modules/next/dist/docs/ oraz w plikach typów.
2. Nie czytaj i nie wypisuj wartości z .env.local. Możesz podawać tylko nazwy zmiennych.
3. Nie osłabiaj logowania, RLS, limitów ani ochrony stron /admin.
4. Gdy potrzebna jest zmiana w Supabase, podaj mi gotowy SQL do wklejenia w SQL Editor
   i poczekaj, aż potwierdzę.
5. Rozmawiaj ze mną po polsku, prostym językiem. Po każdej zmianie uruchom build,
   napraw błędy i napisz w 3 punktach, co zrobiłeś i jak to sprawdzić w przeglądarce.

Na razie niczego nie zmieniaj. Napisz tylko: co dziś widzi niezalogowana osoba pod adresem /,
które strony wymagają logowania i w jakich tabelach są użytkownicy, rozmowy i zużycie tokenów.
```

**Od razu potem:** przejdź do warsztatu 1, uzupełnij pola w prompcie 🟢 Minimum i wklej go. Asystent będzie budował stronę w tle przez kilkanaście minut, gdy prowadzący omawia temat. Do warsztatu 1 wrócisz z prawie gotową stroną.

---

## Warsztat 1 — Landing page produktu (20 min)

**Po co:** ktoś, kto dostanie Twój link, ma w kilka sekund zrozumieć, co to jest i co ma kliknąć. „Landing page” to strona powitalna dla osób, które jeszcze nie mają konta.

**Gotowe, gdy:** nowa osoba rozumie produkt i dochodzi do pierwszego przykładu.

### 🟢 Minimum — cała strona powitalna jednym promptem

Ten prompt jest większy niż zwykle. Asystent pracuje nad nim sam przez kilkanaście minut: poznaje aplikację, pisze teksty, buduje stronę sekcja po sekcji, a na końcu sam ją sprawdza i poprawia. W tym czasie niczego nie klikasz — słuchasz omówienia.

Zanim wkleisz prompt, uzupełnij pięć pól w nawiasach. Pisz zwykłym językiem, po jednym zdaniu.

```text
Zbuduj kompletną stronę powitalną mojego produktu. Pracuj samodzielnie od początku do końca
i nie zadawaj mi pytań. Gdy czegoś nie wiesz, wybierz najprostsze rozsądne rozwiązanie
i zapisz je w podsumowaniu.

O PRODUKCIE
- Nazwa agenta: [nazwa]
- Dla kogo jest: [kto]
- Z jakim problemem ta osoba przychodzi: [problem]
- Co dostaje po użyciu agenta: [rezultat]
- Przykładowe pytanie do agenta: [pytanie]

ETAP 1 — POZNAJ APLIKACJĘ (nic jeszcze nie zmieniaj)
Przeczytaj kod i ustal: które funkcje naprawdę działają (narzędzia, misje, baza wiedzy,
poranny briefing, obrazy), jak działa logowanie i przekierowania oraz jakie kolory, czcionki
i odstępy są już w app/globals.css. Strona ma opisywać tylko to, co naprawdę jest w aplikacji.

ETAP 2 — TREŚĆ
Napisz teksty po polsku, prostym językiem, bez żargonu. Nagłówek mówi o rezultacie
dla odbiorcy, nie o technologii. Sekcje w tej kolejności:
1. Góra strony: nagłówek, jedno zdanie wyjaśnienia, przycisk „Zacznij za darmo”.
2. Problem i rezultat: dwa–trzy zdania „dziś jest tak” i „z agentem jest tak”.
3. Trzy rzeczy, które agent potrafi — każda z krótkim tytułem i jednym zdaniem.
4. Jak to działa w trzech krokach: załóż konto, kliknij przykład, zadaj własne pytanie.
5. Dla kogo to jest — trzy krótkie przykłady sytuacji.
6. Pytania i odpowiedzi: trzy–cztery pytania, które zada nowa osoba (na przykład: co dzieje
   się z moimi danymi, jakie są limity, czy muszę coś instalować). Odpowiadaj tylko tym,
   co wynika z kodu. Jeśli czegoś nie da się ustalić, pomiń to pytanie.
7. Dół strony: powtórzony przycisk „Zacznij za darmo” i stopka z nazwą agenta.
Nie dodawaj wymyślonych opinii klientów, liczb użytkowników, logotypów firm ani cen.

ETAP 3 — BUDOWA
- Strona jest pod adresem / dla osób niezalogowanych. Zalogowana osoba pod / widzi czat,
  tak jak dziś. Nie zmieniaj adresów pozostałych stron. Pozostałe strony i wszystkie
  endpointy nadal wymagają logowania.
- Przyciski prowadzą do rejestracji i logowania. Po zalogowaniu użytkownik trafia do czatu,
  gdzie czeka jeden gotowy przykład do kliknięcia — moje przykładowe pytanie.
- Strona powitalna nie wywołuje modelu i nie czyta danych z bazy.
- Wygląd spójny z resztą aplikacji: użyj kolorów i czcionek z app/globals.css, a nowe kolory
  zapisz jako zmienne CSS w jednym miejscu. Duży, czytelny nagłówek, dużo wolnego miejsca,
  wyraźny przycisk. Sekcje pojawiają się delikatnie, samym CSS-em; u osób, które mają
  w systemie ograniczone animacje, ruchu nie ma.
- Bez nowych bibliotek i bez obrazków z internetu. Ozdoby rysuj CSS-em albo prostym SVG.
- Ruch ma być mocną stroną tej strony i ma prowadzić wzrok:
  · na górze jedna główna animacja: krótka rozmowa z agentem, która „pisze się” na oczach
    odwiedzającego — moje przykładowe pytanie i krótka odpowiedź zgodna z tym, co agent
    potrafi. To zwykły tekst na stronie, podpisany słowem „Przykład”;
  · kolejne sekcje wchodzą płynnie przy przewijaniu, każda trochę inaczej;
  · przyciski i kafelki reagują na najechanie i dotyk.
  Animuj tylko przesunięcie i przezroczystość, żeby ruch był płynny także na telefonie.
  Nic nie miga i nie zasłania tekstu. Strona jest w pełni czytelna także bez animacji.
- Na telefonie (szerokość 360 px) nic nie wychodzi poza ekran, a przycisk widać bez przewijania.
- Jeden nagłówek główny (h1), czytelny kontrast tekstu, przyciski działają z klawiatury.
- Ustaw tytuł i opis strony.

ETAP 4 — SPRAWDŹ SWOJĄ PRACĘ
- Uruchom build i napraw błędy.
- Uruchom aplikację i sprawdź bez logowania: / pokazuje stronę powitalną, a /misje, /dashboard
  i /admin/security nadal przenoszą na logowanie. Jeśli masz dostęp do przeglądarki,
  obejrzyj stronę w szerokości telefonu i komputera.
- Przeczytaj całą stronę jak osoba, która widzi ją pierwszy raz. Skróć wszystko, co da się
  skrócić, usuń powtórzenia i każde zdanie, które niczego nie mówi. Popraw po sobie.
- Sprawdź, czy każde zdanie o możliwościach agenta jest prawdziwe względem kodu.

NA KONIEC napisz: jakie sekcje zbudowałeś, jakie decyzje podjąłeś sam, czego nie udało się
sprawdzić i jak mam obejrzeć stronę w oknie prywatnym.
```

**Gdy asystent pracuje:** nie przerywaj mu. Jeśli zatrzyma się z pytaniem, odpisz: „Zdecyduj sam i dokończ”. Jeśli prosi o zgodę na uruchomienie polecenia — zgódź się.

**Sprawdź:** otwórz http://localhost:3000 w **oknie prywatnym** (incognito) — tam nie jesteś zalogowany. Przewiń stronę do końca: widzisz nagłówek, sekcje i przycisk? Kliknij „Zacznij za darmo”, zaloguj się kontem testowym i kliknij gotowy przykład. Agent odpowiada? **Minimum zrobione.**

### 🔵 Standard — 15-sekundowa rolka do wysyłania

Z gotowej strony powitalnej robisz krótką animację, którą można nagrać i wysłać razem z linkiem.

```text
Zrób z mojej strony powitalnej 15-sekundową rolkę do wysyłania.
- Dodaj stronę /rolka: pionowy ekran o proporcjach telefonu (9:16), dopasowany do okna.
  Po otwarciu sama odtwarza animację, która trwa dokładnie 15 sekund i zatrzymuje się
  na ostatniej planszy.
- Kolejność: 0–3 s problem odbiorcy jednym zdaniem; 3–10 s trzy rzeczy, które agent potrafi,
  jedna po drugiej; 10–15 s nazwa agenta, hasło ze strony powitalnej i adres aplikacji.
- Te same kolory, czcionki i ten sam styl ruchu co na stronie powitalnej. Duże napisy,
  czytelne na telefonie. Bez dźwięku, bez nowych bibliotek, bez wywoływania modelu.
- Strona /rolka jest dostępna bez logowania, nie pokazuje żadnych danych i nie ma do niej
  linku w menu. Kliknięcie albo klawisz R odtwarza animację od początku.
- Adres aplikacji weź ze zmiennej NEXT_PUBLIC_SITE_URL. Jeśli jej nie ma, pokaż samą nazwę.
- Nie zmieniaj zasad logowania dla pozostałych stron.
Na koniec uruchom build i sprawdź, że /misje i /admin/security nadal wymagają logowania.
```

**Sprawdź:** otwórz http://localhost:3000/rolka. Animacja trwa 15 sekund i kończy się nazwą agenta? Teraz ją nagraj:

- **Windows 11:** `Win + Shift + R` (nagrywanie w Narzędziu Wycinanie), zaznacz obszar z rolką.
- **macOS:** `Cmd + Shift + 5`, „Nagraj zaznaczoną część”.
- **Telefon:** po publikacji otwórz adres `/rolka` w telefonie i włącz nagrywanie ekranu.

Zacznij nagrywać, kliknij w rolkę, żeby ruszyła od początku, i zatrzymaj po 15 sekundach.

### 🟣 Dla szybkich — tekst dla Twojego odbiorcy

Przepisz stronę tak, żeby mówiła o problemie **Twojego** odbiorcy, a nie o technologii. Schemat ze slajdu: problem → konkretny rezultat → jeden przycisk.

```text
Moim odbiorcą jest: [kto]. Jego problem: [jaki]. Po użyciu agenta dostaje: [co].
Zaproponuj trzy wersje nagłówka i zdania pod nim — bez słów „AI”, „agent” i „inteligentny”
w nagłówku. Wybiorę jedną, a potem dopasuj do niej resztę strony.
```

**Sprawdź:** pokaż stronę komuś przez 5 sekund i zapytaj: „Do czego to służy?”. Odpowiedź zgadza się z Twoim opisem?

---

## Warsztat 2 — Dashboard użycia z Recharts (25 min)

**Po co:** produkt trzeba obserwować. Dashboard to jedna strona, na której widzisz, ile osób korzysta z agenta i ile to kosztuje. Recharts to biblioteka do rysowania wykresów.

**Gotowe, gdy:** cztery metryki i wykresy Recharts mają sprawdzone źródła.

„Sprawdzone źródła” znaczy: pod każdą liczbą jest napisane, skąd pochodzi, a Ty porównałeś przynajmniej jedną z nich z tym, co widać w Supabase.

### 🟢 Minimum — cztery liczby i wykresy

```text
Dodaj stronę /admin/dashboard z czterema metrykami z ostatnich 7 dni:
użytkownicy, rozmowy, tokeny i koszty.

- Dostęp jak do /admin/security: tylko zalogowany użytkownik z listy ADMIN_EMAILS,
  sprawdzany na serwerze.
- U góry cztery kafelki z liczbami. Niżej wykresy dzień po dniu, narysowane biblioteką
  Recharts. Zainstaluj ją i najpierw sprawdź, czy jej wersja współpracuje z wersją React
  z package.json. Wykresy działają w przeglądarce — umieść je w komponencie klienckim.
- Dane licz na serwerze z istniejących tabel: użytkownicy, rozmowy, api_usage.
  Klucz serwisowy Supabase nie może trafić do przeglądarki.
- Koszty: sprawdź, czy zapisujemy koszt wywołań. Jeśli nie — policz szacunek z tokenów
  i ceny modelu wpisanej w jednym pliku, i podpisz go słowem „szacunek”.
  Gdy kosztu nie da się policzyć, pokaż „brak danych”, a nie zero.
- Pod każdym kafelkiem małym tekstem napisz, z której tabeli pochodzi liczba i jaki okres obejmuje.
- Dzień bez danych pokaż na wykresie jako zero, nie pomijaj go.
```

**Sprawdź:** otwórz http://localhost:3000/admin/dashboard na koncie administratora. Widzisz cztery liczby i wykresy? Teraz porównaj jedną z nich: w Supabase → Table Editor otwórz tabelę rozmów i policz wiersze z ostatnich 7 dni. Liczba się zgadza? **Minimum zrobione.**

### 🔵 Standard — zakres dat, braki i dostęp

```text
Dopracuj dashboard:
- Dodaj przełącznik okresu: 7 dni / 30 dni. Kafelki i wykresy zmieniają się razem.
- Tokeny pokaż z podziałem na wejściowe i wyjściowe.
- Jeśli dla części wywołań nie znamy kosztu, napisz przy kafelku, ilu wywołań to dotyczy.
- Sprawdź dostęp: konto spoza ADMIN_EMAILS i osoba niezalogowana nie widzą ani strony,
  ani danych, z których strona korzysta.
- Napisz mi, jak ręcznie sprawdzić w Supabase każdą z czterech liczb.
```

**Sprawdź:** przełącz okres na 30 dni — liczby rosną albo zostają takie same, nigdy nie maleją. Zaloguj się na zwykłe konto testowe i wejdź na `/admin/dashboard` — widzisz „Brak dostępu”.

### 🟣 Dla szybkich — jedna liczba ważna dla Twojego produktu

Która liczba powie Ci, czy **Twój** agent jest przydatny? Przykłady: która misja jest uruchamiana najczęściej; ile rozmów kończy się odpowiedzią z bazy wiedzy; ile kosztuje jedna rozmowa.

```text
Dodaj do dashboardu piątą metrykę: [opisz ją swoimi słowami].
Najpierw napisz, czy da się ją policzyć z danych, które już zapisujemy. Jeśli nie —
powiedz, czego brakuje, i zaproponuj najprostszą wersję. Nie zmieniaj czterech głównych metryk.
```

---

## Warsztat 3 — Domena, HTTPS i pełny polish (30 min)

**Po co:** link, który wysyłasz, to pierwsze wrażenie. Ikona w karcie przeglądarki, obrazek w podglądzie linku i tryb ciemny sprawiają, że aplikacja wygląda na skończoną. „Polish” to właśnie takie wykończenie.

**Gotowe, gdy:** własny adres z HTTPS; favicon, podgląd linku, manifest i motyw działają.

Cztery elementy:

| Element | Co to jest | Gdzie to widać |
|---|---|---|
| Favicon | mała ikona aplikacji | karta przeglądarki |
| Podgląd linku (og:image) | obrazek i tytuł | po wklejeniu linku w komunikatorze |
| Manifest | plik z nazwą i ikoną aplikacji | przy dodawaniu aplikacji do ekranu telefonu |
| Przełącznik motywu | jasny / ciemny | przycisk w aplikacji |

**Twój adres:** adres na Vercel, który kończy się na `.vercel.app`, jest Twoim własnym adresem i ma HTTPS (kłódkę) od razu. Na nim robisz minimum. Własna domena to poziom Standard — dla osób, które ją mają.

### 🟢 Minimum — cztery elementy pod adresem z HTTPS

Najpierw ustaw adres: w `.env.local` dopisz linię `NEXT_PUBLIC_SITE_URL=` i po znaku równości wklej publiczny adres aplikacji (z `https://` na początku). Tę samą zmienną dodaj w panelu Vercel: projekt → Settings → Environment Variables.

```text
Dodaj cztery elementy wykończenia. Zanim zaczniesz, przeczytaj w node_modules/next/dist/docs/
opisy plików specjalnych w folderze app: favicon/icon, opengraph-image, manifest
oraz opis metadataBase.

1. Favicon: prosta ikona pasująca do mojego agenta — plik icon w folderze app
   (obraz albo wygenerowany kodem). Jeśli w app jest domyślny favicon.ico, zastąp go.
2. Podgląd linku: plik opengraph-image w folderze app, obraz 1200×630 z nazwą agenta
   i jednym zdaniem opisu. Ustaw też tytuł i opis strony. Adres bazowy (metadataBase)
   weź ze zmiennej NEXT_PUBLIC_SITE_URL, żeby adres obrazka był pełny.
3. Manifest: plik manifest w folderze app z nazwą, krótką nazwą, adresem startowym,
   kolorami i ikoną. To tylko opis aplikacji — nie dodawaj trybu offline.
4. Przełącznik motywu jasny/ciemny, widoczny na każdej stronie. Wybór ma zostać
   po odświeżeniu, a strona nie może mignąć złym motywem przy ładowaniu.
   Sprawdź czytelność czatu, strony powitalnej i paneli /admin w obu motywach.

Na końcu wypisz adresy, pod którymi sprawdzę ikonę, obraz podglądu i manifest.
```

Gdy build przechodzi, **opublikuj zmiany na Vercel** tak jak w poprzednich lekcjach.

**Sprawdź** — na publicznym adresie, nie na localhost:

1. **HTTPS:** adres zaczyna się od `https://`, obok jest kłódka.
2. **Favicon:** w karcie przeglądarki widać Twoją ikonę (czasem trzeba odświeżyć stronę z Ctrl+F5).
3. **Podgląd linku:** wklej adres w wiadomości do samego siebie (Messenger, WhatsApp, Slack, Teams). Pojawia się obrazek i tytuł.
4. **Manifest:** otwórz adres manifestu podany przez asystenta — widzisz nazwę swojej aplikacji.
5. **Motyw:** kliknij przełącznik, odśwież stronę — motyw zostaje.

Pięć razy „tak”? **Minimum zrobione.**

### 🔵 Standard — własna domena (jeśli ją masz)

Ten poziom wymaga domeny i dostępu do jej ustawień DNS. Nie masz domeny? Obejrzyj pokaz prowadzącego i przejdź do poziomu „dla szybkich” — minimum masz zaliczone.

Kroki w panelach klikasz sam:

1. Vercel → Twój projekt → **Settings → Domains** → dodaj swoją domenę.
2. Vercel pokaże rekord DNS do ustawienia: dla subdomeny (np. `agent.twojadomena.pl`) rekord **CNAME**, dla domeny głównej rekord **A**. Przepisz wartości **dokładnie z panelu** — każdy projekt ma własne.
3. Dodaj ten rekord u dostawcy domeny. Nie zmieniaj innych rekordów, zwłaszcza pocztowych (MX).
4. Poczekaj, aż Vercel pokaże, że domena jest poprawnie skonfigurowana. Certyfikat HTTPS wystawia się sam, gdy rekord zacznie działać — zwykle po kilku minutach, czasem dłużej.

Potem wklej prompt:

```text
Zmieniam adres aplikacji na własną domenę: [https://twoja-domena].
- Znajdź w kodzie i konfiguracji wszystkie miejsca, które zależą od adresu aplikacji
  (metadataBase, przekierowania po logowaniu, linki w wiadomościach, cron, webhook).
  Popraw te, które da się poprawić w kodzie.
- Wypisz listę rzeczy, które muszę zmienić sam w panelach: zmienna NEXT_PUBLIC_SITE_URL
  na Vercel oraz adresy w Supabase → Authentication → URL Configuration,
  żeby logowanie e-mailem i przez Google wracało na nowy adres.
Nie proś mnie o wklejanie żadnych kluczy.
```

**Sprawdź:** otwórz aplikację pod nową domeną — jest kłódka. Zaloguj się e-mailem i przez Google: po logowaniu jesteś nadal na nowej domenie, a nie na adresie `.vercel.app`.

### 🟣 Dla szybkich — wykończenie w stylu Twojego projektu

```text
Dopasuj wykończenie do charakteru mojego agenta: [opisz styl: kolory, nastrój, odbiorca].
- Ikona i obraz podglądu linku w tych samych kolorach co strona powitalna.
- Obraz podglądu z hasłem ze strony powitalnej zamiast ogólnego opisu.
- Kolory motywu jasnego i ciemnego spójne z tym stylem, z czytelnym kontrastem tekstu.
Pokaż mi plan w 3 krokach, zanim zaczniesz.
```

**Sprawdź:** dodaj aplikację do ekranu głównego telefonu (menu przeglądarki → „Dodaj do ekranu głównego”). Ikona i nazwa są Twoje.

---

## Pokaż, co zrobiłeś

Wklej na czat kursu **link do swojej aplikacji**. Jeśli pod linkiem pojawi się podgląd z obrazkiem — widać od razu, że warsztat 3 działa. Dopisz jedno zdanie: który poziom zrobiłeś w każdym warsztacie.

## Praca domowa (10 pkt)

**Wyślij link 5 osobom i zbierz ich uwagi. Przygotuj 5-minutową prezentację na ostatnie zajęcia.**

| Kryterium | Punkty |
|---|---|
| Uwagi od 5 osób (lista) | 5 |
| Jedna rzecz poprawiona po uwagach | 2 |
| Plan prezentacji w 3 punktach | 3 |

Forma oddania: zrzuty ekranu albo link na czacie kursu.

Wskazówki:

- Nie masz pięciu osób? Wymieńcie się linkami w grupie kursu.
- Poproś o konkret: „Co było niejasne?” i „Co próbowałeś zrobić, a się nie udało?” dają więcej niż „Jak Ci się podoba?”.
- Prezentacja na ostatnich zajęciach ma cztery części: demo na żywo, najciekawsza funkcja, własny scenariusz, czego się nauczyłeś. Szablon planu znajdziesz w materiale lekcji 12.

Wiadomość, którą możesz wysłać:

```text
Cześć! Kończę kurs i zbudowałem własnego agenta AI: [link]
Zajmie Ci to 5 minut: załóż konto, kliknij przykład i spróbuj zadać własne pytanie.
Napisz mi potem dwie rzeczy: co było niejasne i czego Ci zabrakło. Dzięki!
```

## Gdy coś nie działa

| Co widzisz | Co zrobić |
|---|---|
| Po dodaniu strony powitalnej nie da się wejść do czatu | Napisz asystentowi: „Zalogowany użytkownik ma trafiać z / do czatu. Sprawdź przekierowania i napraw”. |
| Wykresy są puste | Wyślij kilka wiadomości do agenta i odśwież. Jeśli nadal pusto — sprawdź w Supabase, czy tabela `api_usage` ma wiersze. |
| Błąd przy instalacji albo wyświetlaniu Recharts | Skopiuj błąd do asystenta i dopisz: „Sprawdź zgodność wersji Recharts z naszą wersją React”. |
| Koszt pokazuje „brak danych” | To poprawne zachowanie, gdy nie znamy ceny. Poproś asystenta o szacunek z tokenów i podpis „szacunek”. |
| Podgląd linku się nie pojawia albo jest stary | Komunikatory zapamiętują podgląd. Wklej link w innej aplikacji albo dopisz na końcu adresu `?v=2`. Sprawdź też, czy `NEXT_PUBLIC_SITE_URL` jest ustawiona na Vercel i czy po jej dodaniu opublikowałeś aplikację ponownie. |
| Stara ikona w karcie | Odśwież z Ctrl+F5 albo otwórz stronę w oknie prywatnym. |
| Vercel pokazuje błąd konfiguracji domeny | Porównaj rekord u dostawcy domeny z wartością w Settings → Domains. Usuń stare rekordy A/CNAME dla tej samej nazwy. Zmiany DNS potrafią trwać dłużej niż zajęcia — wtedy zostajesz przy adresie `.vercel.app`. |
| Po zmianie domeny logowanie wraca na stary adres | Uzupełnij nowy adres w Supabase → Authentication → URL Configuration. |
| Po zmianach nic nie działa | Napisz do asystenta: „Cofnij ostatnią zmianę i wróć do działającej wersji”. W ostateczności weź `starter_lekcja_11`. |

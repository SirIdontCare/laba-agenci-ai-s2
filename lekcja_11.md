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

### Opisz swój produkt — szablon na całe zajęcia

Dziś asystent trzy razy pracuje sam przez kilkanaście minut. Żeby budował **Twój** produkt, a nie ogólny przykład, potrzebuje jednego opisu. Wypełniasz go raz — najlepiej jeszcze przed startem zajęć — i wklejasz w kroku 0. Wszystkie trzy duże prompty z niego korzystają, więc potem już niczego nie uzupełniasz.

Pisz zwykłym językiem, po jednym zdaniu w każdym polu. Przykład wypełnionego opisu:

```text
Nazwa agenta: Plan Tygodnia
Dla kogo jest: dla osób, które pracują na etacie i uczą się wieczorami
Z jakim problemem ta osoba przychodzi: ma za dużo zadań i nie wie, od czego zacząć
Co dostaje po użyciu agenta: plan tygodnia z trzema najważniejszymi zadaniami na każdy dzień
Trzy rzeczy, które agent robi najlepiej:
1. układa plan z listy zadań wklejonej jednym ciągiem
2. pamięta moje stałe terminy i godziny pracy
3. co rano przysyła krótkie podsumowanie dnia
Przykładowe pytanie do agenta: Mam 12 zadań i 3 wolne wieczory. Ułóż mi plan na ten tydzień.
Charakter i wygląd: spokojny, rzeczowy, dużo wolnego miejsca, kolor granatowy z żółtym akcentem
Czego ma nie być: żargonu, wykrzykników, obietnic bez pokrycia
```

### Krok 0 — jeden prompt na początek

Otwórz asystenta w folderze aplikacji i wklej to **raz**. Najpierw zamień w prompcie pola w nawiasach na opis swojego produktu. Kolejne prompty wklejaj w tej samej rozmowie.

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

Na razie nie zmieniaj kodu. Zrób tylko dwie rzeczy:
A. Zapisz poniższy opis mojego produktu bez zmian w pliku PRODUKT.md w głównym folderze
   projektu. Każde kolejne zadanie zaczynaj od przeczytania tego pliku.
B. Napisz: co dziś widzi niezalogowana osoba pod adresem /, które strony wymagają logowania
   i w jakich tabelach są użytkownicy, rozmowy i zużycie tokenów.

OPIS MOJEGO PRODUKTU
Nazwa agenta: [nazwa]
Dla kogo jest: [jedna grupa ludzi]
Z jakim problemem ta osoba przychodzi: [problem]
Co dostaje po użyciu agenta: [rezultat]
Trzy rzeczy, które agent robi najlepiej:
1. [pierwsza]
2. [druga]
3. [trzecia]
Przykładowe pytanie do agenta: [pytanie]
Charakter i wygląd: [na przykład: spokojny i rzeczowy; ulubione kolory]
Czego ma nie być: [na przykład: żargonu, wykrzykników]
```

**Od razu potem:** przejdź do warsztatu 1 i wklej prompt 🟢 Minimum — bez żadnych zmian. Asystent będzie budował stronę w tle przez kilkanaście minut, gdy prowadzący omawia temat. Do warsztatu 1 wrócisz z prawie gotową stroną.

---

## Warsztat 1 — Landing page produktu (20 min)

**Po co:** ktoś, kto dostanie Twój link, ma w kilka sekund zrozumieć, co to jest i co ma kliknąć. „Landing page” to strona powitalna dla osób, które jeszcze nie mają konta.

**Gotowe, gdy:** nowa osoba rozumie produkt i dochodzi do pierwszego przykładu.

### 🟢 Minimum — cała strona powitalna jednym promptem

Ten prompt jest większy niż zwykle. Asystent pracuje nad nim sam przez kilkanaście minut: poznaje aplikację, pisze teksty, buduje stronę sekcja po sekcji, a na końcu sam ją sprawdza i poprawia. W tym czasie niczego nie klikasz — słuchasz omówienia.

Niczego w nim nie uzupełniasz — asystent bierze wszystko z pliku `PRODUKT.md`, który powstał w kroku 0.

```text
Zbuduj kompletną stronę powitalną mojego produktu. Pracuj samodzielnie od początku do końca
i nie zadawaj mi pytań. Gdy czegoś nie wiesz, wybierz najprostsze rozsądne rozwiązanie
i zapisz je w podsumowaniu.

O PRODUKCIE
Przeczytaj plik PRODUKT.md. Jest tam nazwa agenta, odbiorca, jego problem, rezultat, trzy
najważniejsze funkcje, przykładowe pytanie, charakter strony i lista rzeczy, których ma
nie być. Trzymaj się tego opisu w każdym zdaniu i w wyglądzie. Jeśli pliku nie ma albo
zostały w nim puste pola, zatrzymaj się i poproś mnie o uzupełnienie — to jedyny wyjątek
od zasady „bez pytań”.

ETAP 1 — POZNAJ APLIKACJĘ (nic jeszcze nie zmieniaj)
Przeczytaj kod i ustal: które funkcje naprawdę działają (narzędzia, misje, baza wiedzy,
poranny briefing, obrazy), jak działa logowanie i przekierowania oraz jakie kolory, czcionki
i odstępy są już w app/globals.css. Strona ma opisywać tylko to, co naprawdę jest w aplikacji.

ETAP 2 — TREŚĆ
Napisz teksty po polsku, prostym językiem, bez żargonu. Nagłówek mówi o rezultacie
dla odbiorcy, nie o technologii. Sekcje w tej kolejności:
1. Góra strony: nagłówek, jedno zdanie wyjaśnienia, przycisk „Zacznij za darmo”.
2. Problem i rezultat: dwa–trzy zdania „dziś jest tak” i „z agentem jest tak”.
3. Trzy rzeczy, które agent potrafi — weź je z PRODUKT.md, ale tylko te, które naprawdę
   działają w kodzie. Każda z krótkim tytułem i jednym zdaniem.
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
- Wygląd zgodny z charakterem opisanym w PRODUKT.md i spójny z resztą aplikacji: zacznij
  od kolorów i czcionek z app/globals.css, a nowe kolory zapisz jako zmienne CSS w jednym miejscu.
- Poziom: strona ma wyglądać jak strona dopracowanego produktu, a nie jak szablon.
  Bardzo duży, odważny nagłówek, jeden wyrazisty kolor akcentu, tło z głębią (gradient,
  siatka albo kształty SVG w powolnym ruchu), wyraźny rytm sekcji i dużo wolnego miejsca.
  Każda sekcja ma inny układ — nie powtarzaj trzech takich samych kafelków pod rząd.
  U osób, które mają w systemie ograniczone animacje, ruchu nie ma.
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
- Dwie rundy poprawek wyglądu. W każdej oceń stronę jak wymagający projektant, w skali 1–10,
  osobno za: pierwsze wrażenie, czytelność, ruch i wygląd na telefonie. Wypisz trzy
  najsłabsze miejsca i je popraw. Nie kończ na pierwszej wersji, która po prostu działa.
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

### ➕ Opcja płatna dla chętnych — własne obrazy i głos lektora (Higgsfield)

**To nie jest potrzebne do zaliczenia i nie wpływa na punkty.** Strona powitalna i rolka działają bez tego — ozdoby są wtedy rysowane kodem. Ta opcja jest dla osób, które chcą zainwestować w wygląd: własne obrazy na stronie i głos lektora w rolce. Wideo dziś nie generujemy.

Higgsfield (higgsfield.ai) to płatny serwis do generowania obrazów i głosu. **Każda generacja zużywa kredyty — sprawdź koszt w serwisie, zanim klikniesz.**

**Krok 1 — poproś asystenta o gotowe opisy.** Wklej:

```text
Przeczytaj PRODUKT.md i moją stronę powitalną. Niczego nie generuj i nie zmieniaj kodu.
Wypisz tylko teksty do skopiowania:
1. Cztery opisy obrazów do generatora, po angielsku: jeden szeroki na górę strony (16:9)
   i trzy kwadratowe do sekcji z funkcjami agenta. Jeden spójny styl i kolory ze strony.
   Bez napisów na obrazach, bez logotypów i bez prawdziwych osób.
2. Tekst lektora do rolki po polsku: 30–35 słów, czyli około 15 sekund spokojnego czytania,
   w tej samej kolejności co plansze rolki. Bez obietnic, których produkt nie spełnia.
```

**Krok 2 — wygeneruj i pobierz pliki.** W Higgsfield wygeneruj cztery obrazy z opisów i jedno nagranie lektora z tekstu (wybierz polski głos). Pobierz pliki i nazwij je: `hero`, `funkcja-1`, `funkcja-2`, `funkcja-3`, `lektor`. W folderze projektu utwórz folder `public/media` i wrzuć je tam.

Masz Higgsfield podłączony do asystenta? Możesz poprosić go, żeby wygenerował pliki sam i zapisał je w `public/media` — najpierw każ mu podać koszt.

**Krok 3 — wstaw pliki do produktu.** Wklej:

```text
W folderze public/media są moje pliki: hero, funkcja-1, funkcja-2, funkcja-3 i lektor.
Jeśli któregoś nie ma, pomiń go.
- Wstaw obrazy na stronę powitalną: hero na górze, trzy pozostałe w sekcji z funkcjami.
  Sposób wstawiania obrazów sprawdź w node_modules/next/dist/docs/. Każdy obraz ma opis
  dla czytników ekranu, nie spowalnia strony i dobrze wygląda na telefonie.
  Dodaj im spokojny ruch pasujący do reszty strony.
- Na stronie /rolka dodaj nagranie lektora. Dźwięk rusza po kliknięciu przycisku
  „Odtwórz z dźwiękiem”, bo przeglądarki blokują dźwięk bez kliknięcia. Dopasuj czas
  plansz do długości nagrania.
- Pliki z public/media muszą otwierać się bez logowania — sprawdź zasady przekierowań
  i dopuść tylko ten folder. Pozostałe strony nadal wymagają logowania.
- Uruchom build i napisz, jak to sprawdzić.
```

**Sprawdź:** w oknie prywatnym strona powitalna pokazuje Twoje obrazy, a `/rolka` po kliknięciu gra z głosem. Rolkę z dźwiękiem najłatwiej nagrać telefonem (nagrywanie ekranu) albo w Windows 11 (`Win + Shift + R`, z włączonym dźwiękiem systemu).

Dwie zasady: nie generuj głosu ani wizerunku prawdziwych osób bez ich zgody i nie wstawiaj cudzych logotypów.

---

## Warsztat 2 — Dashboard użycia z Recharts (25 min)

**Po co:** produkt trzeba obserwować. Dashboard to jedna strona, na której widzisz, ile osób korzysta z agenta i ile to kosztuje. Recharts to biblioteka do rysowania wykresów.

**Gotowe, gdy:** cztery metryki i wykresy Recharts mają sprawdzone źródła.

„Sprawdzone źródła” znaczy: pod każdą liczbą jest napisane, skąd pochodzi, a Ty porównałeś przynajmniej jedną z nich z tym, co widać w Supabase.

### 🟢 Minimum — cały panel administratora jednym promptem

To znów duży prompt: asystent pracuje sam przez kilkanaście minut. Niczego nie uzupełniasz — nazwę i charakter produktu asystent bierze z `PRODUKT.md`. Wklej i słuchaj omówienia.

```text
Zbuduj panel administratora mojego produktu. Pracuj samodzielnie od początku do końca
i nie zadawaj mi pytań. Gdy czegoś nie wiesz, wybierz najprostsze bezpieczne rozwiązanie
i zapisz je w podsumowaniu.

ETAP 1 — POZNAJ DANE (nic jeszcze nie zmieniaj)
Przeczytaj baza.sql, lib/usage.ts, lib/admin.ts, lib/security-events.ts i stronę
/admin/security. Ustal, skąd wziąć listę kont, rozmowy, zużycie tokenów i zablokowane próby.
Funkcje administracyjne Supabase (lista kont, blokada konta) sprawdź w plikach typów
w node_modules/@supabase — nie pisz ich z pamięci.

ETAP 2 — /admin/dashboard: CZTERY LICZBY I WYKRESY
- Cztery metryki z ostatnich 7 dni: użytkownicy, rozmowy, tokeny i koszty.
- U góry cztery kafelki z liczbami. Niżej wykresy dzień po dniu, narysowane biblioteką
  Recharts. Zainstaluj ją i najpierw sprawdź, czy jej wersja współpracuje z wersją React
  z package.json. Wykresy działają w przeglądarce — umieść je w komponencie klienckim.
- Dane licz na serwerze z istniejących tabel. Klucz serwisowy Supabase nie może trafić
  do przeglądarki.
- Koszty: sprawdź, czy zapisujemy koszt wywołań. Jeśli nie — policz szacunek z tokenów
  i ceny modelu wpisanej w jednym pliku, i podpisz go słowem „szacunek”.
  Gdy kosztu nie da się policzyć, pokaż „brak danych”, a nie zero.
- Pod każdym kafelkiem małym tekstem napisz, z której tabeli pochodzi liczba i jaki okres
  obejmuje. Dzień bez danych pokaż na wykresie jako zero, nie pomijaj go.

ETAP 3 — /admin/users: ZARZĄDZANIE UŻYTKOWNIKAMI
- Tabela kont: e-mail, data założenia, ostatnie logowanie, liczba rozmów, tokeny z 7 dni
  i z dziś, liczba zablokowanych prób, stan konta (aktywne albo zablokowane).
- Sortowanie po zużyciu i wyszukiwanie po adresie e-mail.
- Przy każdym koncie przycisk „Zablokuj” albo „Odblokuj”, z pytaniem o potwierdzenie.
  Użyj blokady wbudowanej w Supabase Auth, wykonywanej wyłącznie na serwerze.
  Jeśli da się prosto sprawić, żeby blokada działała od razu (na przykład sprawdzenie
  w miejscu, gdzie liczymy limity), zrób to. Jeśli nie — napisz mi, po jakim czasie zadziała.
- Administrator nie może zablokować siebie ani innego adresu z ADMIN_EMAILS.
- Każdą blokadę i każde odblokowanie zapisz w security_events: kto, kogo i kiedy.
- Nie dodawaj usuwania kont ani podglądu cudzych rozmów.

ETAP 4 — JEDEN PANEL
- Wspólne menu dla /admin/dashboard, /admin/users i /admin/security. Link „Panel”
  w aplikacji widzi tylko administrator.
- Dostęp jak do /admin/security: tylko zalogowana osoba z listy ADMIN_EMAILS, sprawdzana
  na serwerze — na każdej stronie i w każdej akcji panelu. Konto spoza listy widzi
  „Brak dostępu”, a serwer nie czyta dla niego żadnych danych.
- Istniejącej strony /dashboard nie ruszaj — to strona zwykłego użytkownika.
- Nazwa produktu i charakter wyglądu z pliku PRODUKT.md, spójnie ze stroną powitalną.
  Na telefonie tabela przewija się w poziomie.
- Nie osłabiaj logowania, RLS ani limitów. Jeśli bez zmiany w Supabase się nie obejdzie,
  dokończ całą resztę, a gotowy SQL podaj mi na końcu i dopisz go do baza.sql.

ETAP 5 — SPRAWDŹ SWOJĄ PRACĘ
- Uruchom build i napraw błędy.
- Sprawdź bez logowania: każdy adres /admin/... przenosi na logowanie.
- Przejrzyj swój kod jak ktoś, kto szuka dziur: czy każda akcja panelu sprawdza na serwerze
  listę ADMIN_EMAILS? Czy identyfikator konta przysłany z przeglądarki jest sprawdzany?
  Popraw, co znajdziesz.

NA KONIEC napisz: co zbudowałeś, jakie decyzje podjąłeś sam, jak ręcznie sprawdzić
w Supabase każdą z czterech liczb i czego nie udało się sprawdzić.
```

**Sprawdź:**

1. Otwórz http://localhost:3000/admin/dashboard na koncie administratora. Widzisz cztery liczby i wykresy?
2. Porównaj jedną liczbę: w Supabase → Table Editor otwórz tabelę `conversations` i policz wiersze z ostatnich 7 dni. Zgadza się?
3. Otwórz `/admin/users`. Zablokuj swoje drugie konto testowe (konto B z lekcji 10). W oknie prywatnym zaloguj się jako B i napisz do agenta — dostajesz odmowę? Odblokuj konto.
4. Na koncie B wejdź na `/admin/users` — widzisz „Brak dostępu”.

Cztery razy „tak”? **Minimum zrobione.**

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

To trzeci duży prompt dzisiejszych zajęć. Asystent dodaje cztery elementy, a potem przegląda całą aplikację okiem doświadczonego projektanta i poprawia to, co wygląda niedbale.

```text
Wykończ mój produkt przed pokazaniem go ludziom. Pracuj samodzielnie od początku do końca
i nie zadawaj mi pytań. Gdy czegoś nie wiesz, wybierz najprostsze rozsądne rozwiązanie
i zapisz je w podsumowaniu. Zacznij od przeczytania PRODUKT.md — nazwa, hasło, kolory
i charakter wszystkiego, co dziś dodasz, mają z niego wynikać.

ETAP 1 — CZTERY ELEMENTY WYKOŃCZENIA
Zanim zaczniesz, przeczytaj w node_modules/next/dist/docs/ opisy plików specjalnych
w folderze app: favicon/icon, opengraph-image, manifest oraz opis metadataBase.
1. Favicon: prosta ikona pasująca do mojego agenta — plik icon w folderze app
   (obraz albo wygenerowany kodem). Jeśli w app jest domyślny favicon.ico, zastąp go.
2. Podgląd linku: plik opengraph-image w folderze app, obraz 1200×630 w stylu strony
   powitalnej, z nazwą agenta i jej głównym hasłem. Ustaw też tytuł i opis strony.
   Adres bazowy (metadataBase) weź ze zmiennej NEXT_PUBLIC_SITE_URL, żeby adres obrazka
   był pełny.
3. Manifest: plik manifest w folderze app z nazwą, krótką nazwą, adresem startowym,
   kolorami i ikoną. To tylko opis aplikacji — nie dodawaj trybu offline.
4. Przełącznik motywu jasny/ciemny, widoczny na każdej stronie. Wybór ma zostać
   po odświeżeniu, a strona nie może mignąć złym motywem przy ładowaniu.

ETAP 2 — PRZEGLĄD DOŚWIADCZONEGO PROJEKTANTA
Spójrz na ten produkt jak doświadczony projektant interfejsów dzień przed premierą.
- Przejdź po kolei wszystkie strony: strona powitalna, logowanie, czat, misje, poranny
  briefing, baza wiedzy, strona użytkownika i panel /admin. Dla każdej wypisz, co wygląda
  niedbale albo myli użytkownika: nierówne odstępy, różne rozmiary nagłówków, różne
  przyciski do tej samej rzeczy, puste miejsca bez wyjaśnienia, techniczne komunikaty
  błędów, brak informacji, że coś się ładuje, słaby kontrast, elementy wychodzące poza
  ekran telefonu.
- Wybierz 10 najważniejszych poprawek i je wykonaj. Zacznij od wspólnych zasad zapisanych
  jako zmienne w app/globals.css: jedna skala odstępów, jedna skala rozmiarów tekstu,
  jeden wygląd przycisków i pól. Potem zastosuj je na wszystkich stronach.
- Każda strona ma mieć: wyraźny tytuł, podpowiedź, co zrobić, gdy nie ma jeszcze danych,
  informację o ładowaniu i komunikat błędu po polsku, zwykłym językiem.
- Wszystko ma być czytelne w obu motywach i na telefonie o szerokości 360 px.
- Zmieniasz tylko wygląd i teksty interfejsu. Nie ruszaj działania: logowania, limitów,
  filtrów, bazy, instrukcji agenta ani adresów stron.

ETAP 3 — SPRAWDŹ SWOJĄ PRACĘ
- Uruchom build i napraw błędy.
- Sprawdź bez logowania, że strony aplikacji i /admin nadal przenoszą na logowanie.
- Jeśli masz dostęp do przeglądarki, obejrzyj każdą stronę w obu motywach.

NA KONIEC napisz: listę 10 poprawek w formie „było → jest”, adresy, pod którymi sprawdzę
ikonę, obraz podglądu i manifest, oraz czego nie udało się sprawdzić.
```

Gdy build przechodzi, **opublikuj zmiany na Vercel** tak jak w poprzednich lekcjach.

**Sprawdź** — na publicznym adresie, nie na localhost:

1. **HTTPS:** adres zaczyna się od `https://`, obok jest kłódka.
2. **Favicon:** w karcie przeglądarki widać Twoją ikonę (czasem trzeba odświeżyć stronę z Ctrl+F5).
3. **Podgląd linku:** wklej adres w wiadomości do samego siebie (Messenger, WhatsApp, Slack, Teams). Pojawia się obrazek i tytuł.
4. **Manifest:** otwórz adres manifestu podany przez asystenta — widzisz nazwę swojej aplikacji.
5. **Motyw:** kliknij przełącznik, odśwież stronę — motyw zostaje.
6. **Telefon:** otwórz adres w telefonie i dodaj aplikację do ekranu głównego (menu przeglądarki → „Dodaj do ekranu głównego”). Na ekranie pojawia się Twoja ikona i nazwa agenta.

Sześć razy „tak”? **Minimum zrobione.** Przejrzyj też listę „było → jest” od asystenta i kliknij po aplikacji: czat, misje i logowanie działają jak wcześniej?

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

**Sprawdź:** wyślij link komuś, kto nie zna Twojego projektu. Po samym podglądzie linku umie powiedzieć, do czego służy aplikacja?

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
| Asystent pisze, że nie ma pliku `PRODUKT.md` albo są w nim puste pola | Wklej mu wypełniony opis produktu (szablon jest przed krokiem 0) i dopisz: „Zapisz to w PRODUKT.md i kontynuuj”. |
| Strona wyszła ogólna, nie o moim produkcie | Popraw opis w `PRODUKT.md` — konkretny odbiorca i konkretny rezultat — i napisz: „Przeczytaj PRODUKT.md jeszcze raz i popraw teksty strony powitalnej”. |
| Asystent zatrzymał się w połowie dużego promptu i o coś pyta | Odpisz: „Zdecyduj sam i dokończ”. Jeśli prosi o zgodę na uruchomienie polecenia — zgódź się. |
| Asystent pracuje dłużej niż 20 minut | To się zdarza przy wolniejszym modelu. Nie przerywaj, jeśli widać, że zmienia pliki. Jeśli stoi w miejscu — napisz: „Zakończ na tym, co masz, uruchom build i podsumuj”. |
| Po zablokowaniu konto testowe nadal rozmawia z agentem | Zapytaj asystenta: „Po jakim czasie działa blokada konta i jak sprawić, żeby działała od razu?”. |
| Po przeglądzie projektanta coś przestało działać | Napisz: „Ta funkcja działała przed Twoimi zmianami wyglądu: [która]. Znajdź, co zepsułeś, i napraw bez cofania reszty”. |
| Po zmianach nic nie działa | Napisz do asystenta: „Cofnij ostatnią zmianę i wróć do działającej wersji”. W ostateczności weź `starter_lekcja_11`. |

## Co dalej — płatności i ścieżka zaawansowana

Twój agent ma już stronę powitalną, panel i własny adres. Następny krok produktu to płatności: subskrypcja, potwierdzenie wpłaty i limity zależne od planu. Tego nie robimy na zajęciach — jest w ścieżce zaawansowanej, w osobnym module:

- [Ścieżka zaawansowana — zaprojektuj i zbuduj własnego agenta](https://github.com/SirIdontCare/grupa-zaawansowana-s2)
- [Moduł o płatnościach — Stripe](https://github.com/SirIdontCare/grupa-zaawansowana-s2/blob/main/T5_PLATNOSCI_STRIPE.md)

Ścieżka jest nieobowiązkowa i przeznaczona dla osób, które programują. Moduł o płatnościach robi się w środowisku testowym Stripe, bez prawdziwych pieniędzy, i wymaga własnego klucza do modeli.

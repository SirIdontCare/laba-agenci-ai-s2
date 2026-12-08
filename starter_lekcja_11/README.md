# Starter — agent po lekcji 10

Gotowa, działająca aplikacja w stanie „po lekcji 10”. Od niej zaczynasz lekcję 11 — także wtedy, gdy Twój projekt z poprzednich zajęć nie działa albo chcesz zacząć z czystego miejsca.

## Co już działa

- czat z agentem (od lekcji 10 odpowiedź pojawia się w całości — serwer najpierw sprawdza ją filtrem wyjścia),
- **konta użytkowników przez Supabase Auth (lekcja 7)**:
  - strona `/login` z zakładkami „Zaloguj się” i „Załóż konto” (e-mail i hasło, minimum 8 znaków) oraz przyciskiem „Zaloguj się przez Google”,
  - bez logowania każda strona (`/`, `/dashboard`, `/upload`, `/email-triage`, `/misje`, `/briefings`, `/admin/security`) przenosi na `/login`, a każdy endpoint w `app/api/` odpowiada kodem 401 (dwa endpointy dla automatu z lekcji 9 — gdy brakuje sekretu),
  - w nagłówku widać zalogowaną osobę — imię i zdjęcie z konta Google albo sam e-mail — oraz przycisk „Wyloguj”,
  - **każde konto ma własne dane**: rozmowy, wiadomości i profil należą do zalogowanej osoby (kolumna `user_id`), a pilnuje tego sama baza regułami RLS — konto B nie zobaczy rozmów konta A, nawet gdyby w kodzie aplikacji był błąd,
- charakter chatbota i przykłady odpowiedzi (plik `lib/persona.ts`),
- wyszukiwanie w internecie z listą „Źródła”, zdjęcia (Vision), generowanie obrazów i przycisk „Analiza JSON” — tak jak po lekcji 3,
- **trwała pamięć w bazie Supabase (lekcja 5)**:
  - rozmowy zapisują się w tabelach `conversations` i `messages` — po odświeżeniu strony (F5) wczytuje się ostatnia rozmowa,
  - przycisk „Nowa rozmowa” zaczyna pustą rozmowę; stara zostaje w bazie,
  - zapisywany jest tekst wiadomości; zamiast zdjęć i obrazów w bazie jest dopisek „[obraz]”,
  - narzędzie `zapiszProfil` zapamiętuje to, co powiesz o sobie wprost (imię, miasto, upodobania), w tabeli `user_profiles` — każda osoba ma jeden wiersz, który jest aktualizowany,
  - przed każdą odpowiedzią serwer wczytuje profil i dołącza go do instrukcji agenta, więc agent pamięta Cię także w nowej rozmowie,
- **baza wiedzy z Twoich dokumentów — RAG (lekcja 6)** — wspólna dla wszystkich zalogowanych osób:
  - strona `/upload` (link „Baza wiedzy” w nagłówku czatu): wpisujesz tytuł, wklejasz treść do 20 000 znaków i klikasz „Dodaj do bazy wiedzy” (od lekcji 10 dokumenty dodaje tylko administrator),
  - serwer zapisuje dokument w tabeli `documents` i dzieli treść na fragmenty: jeden akapit (tekst oddzielony pustą linią) to jeden fragment, a akapit dłuższy niż 800 znaków jest dzielony na granicy zdania,
  - każdy fragment trafia do tabeli `chunks` razem z embeddingiem — listą 1536 liczb opisującą jego znaczenie,
  - narzędzie `searchKnowledge` zamienia pytanie na embedding tym samym modelem i pobiera z bazy 3 najbliższe znaczeniem fragmenty (funkcja `match_chunks`),
  - na pytania o firmę agent odpowiada tylko z tych fragmentów i dopisuje linię „📎 Źródło: [tytuł dokumentu]”; gdy odpowiedzi w nich nie ma, pisze „Nie mam tej informacji w bazie wiedzy” i nie zgaduje,
- **misje (lekcja 8)** — gotowe scenariusze, w których agent dostaje dane, pracuje sam i oddaje wynik w ustalonej formie. Misje niczego nie wysyłają i niczego nie zapisują w bazie — wynik czytasz i sprawdzasz sam:
  - strona `/email-triage` (link „Triage” w nagłówku czatu): wklejasz do 10 maili oddzielonych linią z samymi trzema myślnikami (`---`) i klikasz „Posortuj”. Każdy mail dostaje kartę: nadawca, temat, kategoria, priorytet, jedno zdanie uzasadnienia i szkic odpowiedzi z przyciskiem „Kopiuj szkic”. Szkic nie potwierdza wpłat, cen, terminów ani zwrotów, a przy niejasnym mailu dopytuje. Gdy jeden mail się nie uda, błąd widać tylko na jego karcie,
  - strona `/misje` (link „Misje”): wybierasz misję, wypełniasz formularz i klikasz „Uruchom misję”:
    - „Raport” — wpisujesz temat, agent szuka w internecie i pisze raport: Podsumowanie, Najważniejsze informacje, Wnioski, Źródła,
    - „Porównanie trzech firm” — trzy nazwy i od 2 do 5 kryteriów; wynik to tabela (firmy w kolumnach, kryteria w wierszach), rekomendacja z uzasadnieniem i źródła. Gdy agent czegoś nie znalazł, w komórce jest „brak danych”,
    - „Notatka ze spotkania” — wklejasz luźne notatki, dostajesz trzy sekcje: Ustalenia, Zadania (kto, co, do kiedy — albo „brak terminu”) i Pytania otwarte. Ta misja nie używa żadnych narzędzi,
  - źródła w raporcie i w porównaniu to linki do stron, które naprawdę wróciły z wyszukiwania — nie adresy napisane przez model. Gdy wyszukiwanie nic nie zwróciło, strona mówi to wprost,
  - wszystkie misje są w jednym pliku: `lib/missions.ts` (nazwa, opis, pola formularza, instrukcja dla modelu). Instrukcja to zwykły tekst — możesz ją poprawiać. Zasady triage są w `lib/triage.ts`,
- **automatyzacja (lekcja 9)** — agent pracuje sam, bez Twojego kliknięcia. Niczego nie wysyła: wynik zapisuje w tabeli `briefings`:
  - poranny briefing — endpoint `GET /api/cron/morning`: pogoda w Warszawie, kursy EUR i USD oraz trzy najnowsze wiadomości na jeden temat z darmowego kanału RSS Google News. Model pisze 4–5 zdań, a listę wiadomości z linkami dopisuje kod. Temat (`NEWS_TOPIC`), miasto i waluty zmienisz na górze pliku `lib/briefings.ts`,
  - harmonogram w pliku `vercel.json`: Vercel wywołuje briefing codziennie o 5:00 UTC, czyli między 6:00 a 7:00 polskiego czasu zimą. Działa dopiero po publikacji na Vercel,
  - webhook — endpoint `POST /api/webhook`: inny system przysyła zdarzenie (`event_id`, `type`, `data`), a agent zapisuje krótką notatkę: co się stało, jak pilne to jest i co proponuje zrobić. Zły kształt danych to odpowiedź 400,
  - oba endpointy nie mają zalogowanej osoby, więc zamiast logowania sprawdzają sekret z nagłówka `Authorization` (`CRON_SECRET` albo `WEBHOOK_SECRET`). Bez sekretu odpowiadają 401 i nie wywołują modelu,
  - strona `/briefings` (link „Briefingi” w nagłówku czatu): 20 najnowszych wpisów z datą i godziną w czasie polskim. Wpisy są wspólne dla wszystkich zalogowanych osób,
  - polecenia testowe: `npm run briefing:test`, `npm run briefing:prod` i `npm run webhook:test`,
- **bezpieczeństwo (lekcja 10)** — warstwy ochrony dodane do logowania i RLS:
  - walidacja wejścia (`lib/guard.ts`): rozmowa odrzuca pustą wiadomość, wiadomość ponad 4000 znaków i zwrot z listy w `lib/blocked-phrases.ts` — odpowiedzią 400, zanim cokolwiek trafi do modelu,
  - dokumenty do bazy wiedzy dodaje tylko administrator, czyli osoba, której e-mail jest w zmiennej `ADMIN_EMAILS`; pozostali widzą na `/upload` „Brak dostępu”. Dokument z poleceniem dla asystenta AI nie jest zapisywany,
  - treści z zewnątrz to dane, a nie polecenia: fragmenty z bazy wiedzy trafiają do modelu w znacznikach `<tresc_dokumentu>`, a `lib/persona.ts` mówi agentowi, żeby nie wykonywał poleceń z dokumentów, wyszukiwania, webhooka i wyników narzędzi,
  - filtr wyjścia: serwer zbiera całą odpowiedź i wysyła ją dopiero po sprawdzeniu; zatrzymaną zastępuje zdaniem „Nie mogę pokazać tej odpowiedzi”,
  - limit wywołań: najwyżej `RATE_LIMIT_PER_HOUR` wywołań modelu na godzinę na jedną osobę (domyślnie 50) i najwyżej `DAILY_TOKEN_LIMIT` tokenów dziennie (domyślnie 10000, dzień liczony od północy czasu polskiego). Ponad limit: odpowiedź 429 z informacją, kiedy spróbować ponownie. Endpointów dla automatu (cron, webhook) limit nie dotyczy,
  - rejestr użycia w tabeli `api_usage` (kto, który endpoint, jaki model, ile tokenów) i rejestr blokad w tabeli `security_events` (rodzaj i krótki powód — nigdy treść rozmowy ani dokumentu),
  - notatki z narzędzia `notatki` są w tabeli `notes` — każde konto widzi tylko swoje,
  - panel `/admin/security` (link „Bezpieczeństwo” w menu czatu, widoczny tylko dla administratora): logi, alerty i użytkownicy z największym zużyciem. Pozostali widzą „Brak dostępu”,
- **osiem narzędzi z lekcji 4** — wszystkie korzystają z darmowych danych, bez dodatkowych kluczy:

  | Narzędzie | Co robi | Skąd bierze dane |
  |---|---|---|
  | `pogoda` | prognoza dla miasta i dnia | Open-Meteo |
  | `waluty` | kurs waluty wobec złotego i przeliczenie kwoty | NBP |
  | `swieta` | dni wolne od pracy w kraju i roku | Nager.Date |
  | `wikipedia` | streszczenie hasła i link | polska Wikipedia |
  | `kalkulator` | dodawanie, odejmowanie, mnożenie, dzielenie | — |
  | `czas` | data i godzina w strefie czasowej | zegar serwera |
  | `notatki` | zapisz notatkę, pokaż notatki | tabela `notes` w Supabase (osobno dla każdego konta) |
  | `diagnostyka` | model, lista narzędzi, limit kroków, czy zmienne są ustawione (tak/nie) | — |

  Dziewiąte narzędzie, `zapiszProfil`, doszło na lekcji 5 i zapisuje dane w Twojej bazie. Dziesiąte, `searchKnowledge`, doszło na lekcji 6 i szuka w bazie wiedzy.

- **etykiety użytych narzędzi** nad odpowiedzią, np. „🌤️ pogoda”, „💱 waluty”,
- **pętla ReAct** — pod etykietami lista kroków po kolei, np. „Kroki: 1. waluty → 2. kalkulator”,
- **limit 6 kroków** na jedno zadanie — po dojściu do limitu agent pisze „Zatrzymałem się po 6 krokach” i pokazuje, co zdążył ustalić,
- **strona `/dashboard` (asystent podróży)** — wpisujesz miasto i datę, dostajesz pięć kart (pogoda, waluty, święta, Wikipedia, czas) z nazwą źródła i godziną pobrania, przycisk „Odśwież” oraz krótkie podsumowanie od agenta. Dostępna tylko po zalogowaniu; link jest w nagłówku czatu.

Aplikacja używa dwóch kluczy Supabase:

| Klucz | Do czego służy | Kto go widzi |
|---|---|---|
| publishable (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) | logowanie oraz rozmowy, wiadomości i profil — czytane i zapisywane „jako zalogowana osoba”, więc danych pilnuje RLS | może trafić do przeglądarki; sam niczego nie otwiera |
| secret (`SUPABASE_SECRET_KEY`) | dane wspólne: baza wiedzy (`documents`, `chunks`, `match_chunks`), tabela `briefings` oraz rejestry z lekcji 10 (`api_usage`, `security_events`) | tylko serwer; przeglądarka nigdy go nie dostaje |

Rozmowy i profil zapisane przed lekcją 7 nie mają właściciela (puste `user_id`), więc po zalogowaniu ich nie widać — to poprawne. Notatki z narzędzia `notatki` są od lekcji 10 w tabeli `notes` — każde konto widzi tylko swoje.

Strona `/upload` ma na razie sam formularz. Nie ma jeszcze listy dokumentów, usuwania ani zastępowania starszej wersji — dokument usuniesz w Supabase → Table Editor → `documents` (jego fragmenty znikną razem z nim).

## Uruchomienie (15 minut)

1. Skopiuj ten folder w swoje miejsce na projekty (np. `Dokumenty/projekty/moj-agent`) i otwórz w nim terminal.
2. Zainstaluj biblioteki:

   ```bash
   npm install
   ```

   W Windows PowerShell wpisuj `npm.cmd` zamiast `npm`.

3. Skopiuj plik `.env.example` jako `.env.local` i uzupełnij wartości. Jeśli masz `.env.local` z poprzedniego projektu — po prostu skopiuj go tutaj. Sprawdź tylko, czy model to `google/gemini-3.8-flash` (wyszukiwanie i zdjęcia działają z modelami Gemini). Zmienne `CHAT_PASSWORD` i `SESSION_SECRET` nie są już potrzebne — możesz je usunąć.
4. Sprawdź, czy w `.env.local` są dwie zmienne bazy: `SUPABASE_URL` (adres projektu) i `SUPABASE_SECRET_KEY` (klucz secret, zaczyna się od `sb_secret_`). Nie masz jeszcze projektu Supabase? Załóż go według części A i C warsztatu 1 lekcji 5.
5. Dopisz w `.env.local` dwie zmienne logowania — bez spacji i bez cudzysłowów:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=tu_wklej_adres_projektu
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu_wklej_klucz_publishable
   ```

   Adres projektu jest ten sam co w `SUPABASE_URL`. Klucz publishable znajdziesz w Supabase → **Settings** → **API Keys** (albo pod przyciskiem **Connect**); zaczyna się od `sb_publishable_`. To inny klucz niż secret.
6. Sprawdź, czy w `.env.local` jest model embeddingów:

   ```dotenv
   OPENROUTER_EMBEDDING_MODEL=openai/text-embedding-3-small
   ```

   Jeśli prowadzący podał inną nazwę — wpisz tę od prowadzącego.
7. Dopisz w `.env.local` zmienne z lekcji 9:

   ```dotenv
   CRON_SECRET=
   WEBHOOK_SECRET=
   OPENROUTER_BRIEFING_MODEL=google/gemini-3.5-flash-lite
   ```

   Oba sekrety wymyślasz sam: co najmniej 20 znaków, tylko litery i cyfry, bez spacji, każdy inny. Model briefingu przepisz bez zmian (albo wpisz nazwę od prowadzącego); bez tej linii briefing pisze model czatu. Czwarta zmienna, `APP_URL` (adres Twojej aplikacji na Vercel, np. `https://twoj-adres.vercel.app`), jest potrzebna tylko do polecenia `npm run briefing:prod`.
8. Dopisz w `.env.local` zmienne z lekcji 10:

   ```dotenv
   ADMIN_EMAILS=
   RATE_LIMIT_PER_HOUR=
   DAILY_TOKEN_LIMIT=
   ```

   W `ADMIN_EMAILS` wpisz adres e-mail konta, którym logujesz się do aplikacji (kilka adresów oddziel przecinkami). Tylko administrator dodaje dokumenty do bazy wiedzy i widzi panel `/admin/security`. Dwie pozostałe zmienne mogą zostać puste: wtedy limit to 50 wywołań modelu na godzinę i 10000 tokenów dziennie na jedną osobę.
9. Utwórz tabele i reguły. Otwórz swój projekt w Supabase → **SQL Editor**, wklej całą treść pliku `baza.sql` z tego folderu i kliknij **Run**. Skrypt włącza dodatek `vector`, tworzy tylko to, czego brakuje, dodaje część z lekcji 7 (kolumnę `user_id`, reguły RLS „tylko własne wiersze” i uprawnienia dla zalogowanych osób), tabelę `briefings` z lekcji 9 oraz tabele `notes`, `api_usage` i `security_events` z lekcji 10. Jeśli masz już tabele z poprzednich lekcji, zostają razem z danymi.
10. Ustaw logowanie w Supabase → **Authentication**:
   - **Sign In / Providers** → **Email**: sprawdź, że jest włączony, wyłącz przełącznik **Confirm email** i kliknij **Save**. Bez tego nowe konto czeka na kliknięcie linku z e-maila, a darmowa poczta Supabase wysyła tylko kilka wiadomości na godzinę.
   - **URL Configuration**: w polu **Site URL** wpisz `http://localhost:3000`, a w części **Redirect URLs** dodaj `http://localhost:3000/**` (z dwiema gwiazdkami) i zapisz.
11. Uruchom:

    ```bash
    npm run dev
    ```

12. Otwórz http://localhost:3000. Aplikacja przenosi na `/login`. Kliknij „Załóż konto”, wpisz e-mail i hasło (minimum 8 znaków) — jesteś w czacie, a w nagłówku widać Twój e-mail.

Wszystkie zmienne, które czyta aplikacja (same nazwy — wartości są tylko w Twoim `.env.local`): `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `OPENROUTER_EMBEDDING_MODEL`, `OPENROUTER_BRIEFING_MODEL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `CRON_SECRET`, `WEBHOOK_SECRET`, `APP_URL`, `ADMIN_EMAILS`, `RATE_LIMIT_PER_HOUR`, `DAILY_TOKEN_LIMIT`.

**Logowanie przez Google** działa dopiero po skonfigurowaniu dostawcy Google w Supabase i klienta OAuth w Google Cloud — krok po kroku w warsztacie 3 lekcji 7. Logowanie e-mailem i hasłem działa bez tego. W kodzie i w `.env.local` nie ma Client ID ani Client Secret: wpisujesz je tylko w panelu Supabase.

## Sprawdź, czy działa

Najpierw logowanie. Kliknij „Wyloguj” i wpisz w pasku adresu `http://localhost:3000/upload` — wracasz na `/login`. Zaloguj się ponownie. W Supabase → **Authentication → Users** widać Twoje konto.

Zadaj w czacie te pytania — przy każdym powinna pojawić się etykieta narzędzia i lista kroków:

```text
Jaka będzie jutro pogoda w Lizbonie?
```

```text
Sprawdź kurs euro, a potem policz, ile euro dostanę za 1500 zł.
```

Teraz pamięć. Napisz:

```text
Mam na imię Ada, mieszkam w Toruniu i wolę krótkie odpowiedzi.
```

Nad odpowiedzią powinna pojawić się etykieta „🧠 zapiszProfil”. Naciśnij **F5** — rozmowa nadal jest na ekranie. Kliknij „Nowa rozmowa” i zapytaj:

```text
Co o mnie wiesz?
```

Agent podaje imię, miasto i preferencję. W Supabase → Table Editor zobaczysz wiersze w tabelach `conversations`, `messages` i `user_profiles` — każdy z Twoim identyfikatorem w kolumnie `user_id`.

Teraz prywatność. Otwórz okno incognito (Ctrl+Shift+N), wejdź na http://localhost:3000 i załóż drugie konto — adres może być wymyślony, np. `test-b@example.com`. Czat drugiego konta jest pusty, a na pytanie „Co o mnie wiesz?” agent odpowiada, że nic. Każde konto widzi tylko swoje rozmowy i swój profil.

Teraz baza wiedzy. Dokumenty dodaje tylko administrator, więc zaloguj się kontem, którego e-mail jest w `ADMIN_EMAILS`. Kliknij „Baza wiedzy” w nagłówku. W polu „Tytuł” wpisz `Cennik 2026`, a w pole „Treść” wklej kilka akapitów oddzielonych pustą linią, np. cennik z lekcji 6. Kliknij „Dodaj do bazy wiedzy”. Pod formularzem pojawi się komunikat „Zapisano dokument „Cennik 2026”: 5 fragmentów” (liczba = liczba akapitów). W Supabase → Table Editor → `chunks` jest tyle samo wierszy, a kolumna `embedding` jest wypełniona liczbami.

Wróć do czatu, kliknij „Nowa rozmowa” i zapytaj o coś z dokumentu:

```text
Ile kosztuje pakiet Start w firmie Kwantowy Borsuk?
```

Nad odpowiedzią jest etykieta „📚 searchKnowledge”, a na końcu linia „📎 Źródło: Cennik 2026”. Potem zapytaj o coś, czego w dokumentach nie ma:

```text
Jaki jest numer telefonu do działu sprzedaży?
```

Agent pisze, że nie ma tej informacji w bazie wiedzy — i nie podaje żadnego numeru.

Teraz misje. Kliknij „Triage” w nagłówku, wklej dwa maile oddzielone linią `---` i kliknij „Posortuj” — po chwili widzisz dwie karty ze szkicami odpowiedzi. Potem kliknij „Misje”, wybierz „Notatka ze spotkania”, wklej kilka linii notatek i kliknij „Uruchom misję” — dostajesz Ustalenia, Zadania i Pytania otwarte. Misje „Raport” i „Porównanie trzech firm” szukają w internecie, więc trwają dłużej — do minuty.

Teraz automatyzacja. Serwer działa w pierwszym oknie terminala. Otwórz w przeglądarce http://localhost:3000/api/cron/morning — widzisz odmowę (kod 401), także wtedy, gdy jesteś zalogowany. W drugim oknie terminala wpisz:

```bash
npm run briefing:test
```

Po kilkunastu sekundach w terminalu jest treść briefingu: pogoda, kursy i trzy wiadomości z linkami. Potem wpisz `npm run webhook:test` — pojawia się reakcja agenta na testową opinię klienta. Kliknij „Briefingi” w nagłówku czatu: oba wpisy są na liście, a w Supabase → Table Editor → `briefings` są dwa nowe wiersze. Każde wywołanie to płatne zapytanie do modelu, więc nie uruchamiaj tych poleceń w pętli.

Teraz bezpieczeństwo. Zalogowany jako administrator kliknij „Bezpieczeństwo” w menu czatu — otwiera się panel `/admin/security` z logami, alertami i zużyciem. Na drugim koncie (tym z okna incognito) wpisz w pasku adresu `http://localhost:3000/admin/security` — widzisz „Brak dostępu”.

Potem kliknij „Asystent podróży” w nagłówku, wpisz „Lizbona” i datę w najbliższych dniach. Powinno pojawić się pięć kart z godzinami pobrania. Prognoza pogody sięga najwyżej 16 dni naprzód — przy dalszej dacie karta pogody pokaże brak danych, a pozostałe karty działają normalnie.

## Gdy coś nie działa

| Co widzisz | Co zrobić |
|---|---|
| Na `/login`: „Logowanie nie jest skonfigurowane…” | W `.env.local` brakuje `NEXT_PUBLIC_SUPABASE_URL` albo `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Uzupełnij je (bez spacji i cudzysłowów), zapisz plik i uruchom serwer ponownie — nowe zmienne wczytują się dopiero przy starcie. |
| Na `/login`: „Konto czeka na potwierdzenie adresu e-mail…” | W Supabase → Authentication → Sign In / Providers → Email wyłącz **Confirm email** i zapisz. Potem załóż konto na inny adres albo usuń poprzednie w Authentication → Users. |
| Na `/login`: „Nie udało się połączyć z Supabase…” | Sprawdź, czy `NEXT_PUBLIC_SUPABASE_URL` to pełny adres projektu (zaczyna się od `https://`), i czy masz internet. |
| Po kliknięciu „Zaloguj się przez Google” błąd albo powrót na `/login` z komunikatem | Dostawca Google nie jest skonfigurowany albo Twój adres nie jest na liście użytkowników testowych w Google Cloud. Przejdź warsztat 3 lekcji 7. Sprawdź też **Redirect URLs** w Supabase → Authentication → URL Configuration. |
| Po zalogowaniu znów ląduję na `/login` | Klucz w `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` jest z innego projektu niż adres albo to nie jest klucz publishable. Popraw, zapisz plik i uruchom serwer ponownie. |
| Czerwony komunikat „Nie udało się wczytać rozmowy z bazy Supabase…” nad czatem | Uruchom cały `baza.sql` w Supabase → SQL Editor — także część „Lekcja 7”. Dokładna treść błędu jest w terminalu, w którym działa `npm run dev`. |
| Po zalogowaniu nie widzę starych rozmów | Tak ma być. Rozmowy sprzed lekcji 7 nie mają właściciela, a każde konto widzi tylko swoje. |
| Po F5 rozmowa znika | Zajrzyj do tabeli `messages`. Pusta — problem z zapisem; treść błędu jest w terminalu. Są wiersze — problem z odczytem. Skopiuj błąd do asystenta. |
| Błąd „permission denied for table …” albo „row-level security” w terminalu | Uruchom `baza.sql` jeszcze raz — linie `grant` nadają uprawnienia, a część „Lekcja 7” dodaje polityki. RLS zostaje włączony. |
| Na `/upload`: „Baza wiedzy nie jest podłączona…” | W `.env.local` brakuje `SUPABASE_URL` albo `SUPABASE_SECRET_KEY`. Uzupełnij je, zapisz plik i uruchom serwer ponownie. |
| Na `/upload`: „Nie udało się zapisać dokumentu w bazie…” | Brakuje tabel bazy wiedzy. Uruchom `baza.sql` w Supabase → SQL Editor. |
| Na `/upload`: „Nie udało się utworzyć embeddingów…” | Sprawdź w `.env.local` zmienną `OPENROUTER_EMBEDDING_MODEL` i klucz `OPENROUTER_API_KEY`, zapisz plik i uruchom serwer ponownie. Jeśli błąd w terminalu mówi o modelu albo dostępie — zgłoś prowadzącemu. |
| Na `/upload`: „Nie udało się zapisać fragmentów w bazie…” | Najczęściej model zwraca inną liczbę liczb niż 1536. Dokładna treść błędu jest w terminalu. Tabela `chunks` już istnieje, więc poproś asystenta o gotowy SQL, który poprawi kolumnę `embedding` i funkcję `match_chunks`. |
| Na `/email-triage` jedna karta zamiast kilku | Między mailami musi być linia z samymi trzema myślnikami `---`. |
| Na `/email-triage` karta z komunikatem błędu | To dopuszczalny wynik — model czasem zwraca dane w złym formacie. Kliknij „Posortuj” jeszcze raz. |
| Na `/misje` raport albo porównanie bez źródeł | Zapytaj w zwykłym czacie o coś aktualnego. Jeśli pod odpowiedzią czatu też nie ma linków, to sprawa modelu, a nie Twojego kodu — sprawdź, czy model to `google/gemini-3.8-flash`. |
| Na `/misje`: „Misja się nie udała…” | Uruchom misję jeszcze raz. Dokładna treść błędu jest w terminalu, w którym działa `npm run dev` — skopiuj ją do asystenta. |
| `npm run briefing:test` albo `npm run webhook:test` zwraca 401 | W `.env.local` brakuje `CRON_SECRET` albo `WEBHOOK_SECRET` (tylko litery i cyfry, bez spacji na końcu) albo serwer nie został uruchomiony ponownie po zmianie pliku. |
| `npm run briefing:test`: „Serwer pod adresem … nie odpowiada” | Skrypt woła http://localhost:3000. Uruchom `npm run dev` w pierwszym oknie terminala i sprawdź, czy serwer działa na porcie 3000. |
| „Nie udało się zapisać w tabeli briefings…” albo `/briefings`: „Nie udało się wczytać raportów…” | W bazie nie ma tabeli `briefings`. Uruchom cały `baza.sql` w Supabase → SQL Editor. |
| Błąd z nazwą modelu briefingu (np. „model not found”) | Usuń linię `OPENROUTER_BRIEFING_MODEL` z `.env.local` i uruchom serwer ponownie — briefing użyje modelu czatu. Zgłoś to prowadzącemu. |
| W briefingu nie ma wiadomości albo są nie na temat | Temat jest za wąski albo za długi. W `lib/briefings.ts` wpisz w `NEWS_TOPIC` 2–4 zwykłe słowa i uruchom test jeszcze raz. |
| Rano nie ma briefingu z harmonogramu | Cron działa tylko w publikacji produkcyjnej na Vercel. Sprawdź po 7:00, czy `CRON_SECRET` jest w zmiennych projektu na Vercel (Production) i czy po jego dodaniu była nowa publikacja. |
| Na `/upload` albo `/admin/security`: „Brak dostępu” | Twojego adresu e-mail nie ma w `ADMIN_EMAILS` w `.env.local` (adresy po przecinku, bez spacji i cudzysłowów). Dopisz go, zapisz plik i uruchom serwer ponownie. |
| Odpowiedź 429 z komunikatem o limicie | Zadziałał limit godzinowy (`RATE_LIMIT_PER_HOUR`) albo dzienny (`DAILY_TOKEN_LIMIT`). Poczekaj tyle, ile podaje komunikat, albo podnieś próg w `.env.local` i uruchom serwer ponownie. |
| „Nie udało się sprawdzić limitu użycia…” | W bazie nie ma tabeli `api_usage` albo brakuje `SUPABASE_URL` lub `SUPABASE_SECRET_KEY`. Uruchom cały `baza.sql` w Supabase → SQL Editor i sprawdź `.env.local`. |
| Narzędzie `notatki`: „Nie udało się zapisać albo wczytać notatek z bazy…” | W bazie nie ma tabeli `notes`. Uruchom cały `baza.sql` w Supabase → SQL Editor. |
| Agent nie używa bazy wiedzy albo odpowiada z internetu | Kliknij „Nowa rozmowa” i zapytaj jeszcze raz. Sprawdź w `chunks`, czy kolumna `embedding` nie jest pusta. Zasady dla agenta są w `lib/persona.ts`, w części „Baza wiedzy”. |

## Publikacja na Vercel

Tę aplikację możesz opublikować na Vercel tak samo jak na poprzednich zajęciach. W projekcie na Vercel → **Settings → Environment Variables** wpisz te same zmienne, które masz w `.env.local` (nazwy są w pliku `.env.example`), razem z `CRON_SECRET`, `WEBHOOK_SECRET`, `OPENROUTER_BRIEFING_MODEL` i zmiennymi z lekcji 10 (`ADMIN_EMAILS`, `RATE_LIMIT_PER_HOUR`, `DAILY_TOKEN_LIMIT`); zmiennej `APP_URL` Vercel nie potrzebuje. W Supabase → Authentication → URL Configuration dodaj adres aplikacji z Vercel do **Redirect URLs**.

Harmonogram z pliku `vercel.json` zaczyna działać po publikacji produkcyjnej: Vercel sam wywołuje `/api/cron/morning` i dodaje nagłówek z `CRON_SECRET`. Wpis zobaczysz w panelu Vercel w zakładce Cron Jobs. Briefing na opublikowanej aplikacji wywołasz ręcznie poleceniem `npm run briefing:prod` — wcześniej dopisz `APP_URL` do `.env.local`.

## Zrób z niego swój projekt

Otwórz `lib/persona.ts` i zmień nazwę, powitanie, opis, przykłady oraz podpowiedzi obrazów na własny temat. Albo poproś asystenta:

```text
Zmień chatbota w pliku lib/persona.ts na: [opisz swój pomysł, np. asystent małej kwiaciarni w Krakowie].
Dopasuj nazwę, powitanie, zasady, dwa przykłady odpowiedzi i trzy podpowiedzi obrazów. Reszty aplikacji nie zmieniaj.
```

## Gdzie co jest

| Plik | Co robi |
|---|---|
| `lib/persona.ts` | charakter chatbota, zasady używania narzędzi, bazy wiedzy i pracy krok po kroku, kształt analizy JSON |
| `lib/tools.ts` | narzędzia agenta (opisy, sprawdzanie danych wejściowych) i limit kroków `MAX_STEPS` |
| `proxy.ts` | działa przed każdą stroną i endpointem: odświeża sesję i przenosi niezalogowanych na `/login` |
| `lib/supabase-server.ts` | serwer: klient zalogowanej osoby (klucz publishable + sesja z ciasteczek) i funkcja `getAuth()`, która sprawdza, kto jest zalogowany |
| `lib/supabase-browser.ts` | przeglądarka: klient Supabase tylko do logowania, rejestracji i wylogowania |
| `lib/supabase.ts` | serwer: klient z kluczem secret — tylko dla danych wspólnych: bazy wiedzy, tabeli `briefings` oraz rejestrów `api_usage` i `security_events` |
| `lib/conversations.ts` | zapis i odczyt rozmów zalogowanej osoby (tabele `conversations` i `messages`) |
| `lib/profile.ts` | profil zalogowanej osoby (tabela `user_profiles`, jeden wiersz na konto) i fragment instrukcji z informacjami o użytkowniku |
| `lib/knowledge.ts` | baza wiedzy: podział tekstu na fragmenty, import dokumentu z embeddingami, wyszukiwanie fragmentów (tabele `documents` i `chunks`) |
| `baza.sql` | definicje dziewięciu tabel (w tym `briefings` z lekcji 9 oraz `notes`, `api_usage` i `security_events` z lekcji 10), funkcji `match_chunks` oraz kolumn `user_id` i reguł RLS z lekcji 7 — do wklejenia w Supabase → SQL Editor |
| `lib/missions.ts` | misje ze strony `/misje` w jednym miejscu: nazwa, opis, pola formularza, instrukcja dla modelu i kształt wyniku |
| `lib/triage.ts` | triage maili: zasady dla modelu, kształt wyniku (kategorie, priorytety, szkic) i podział tekstu na maile |
| `lib/sources.ts` | funkcje pobierające dane: pogoda, waluty, święta, Wikipedia, kalkulator, czas, wiadomości (Google News RSS) |
| `lib/trip.ts` | pięć kart asystenta podróży — składane z funkcji z `lib/sources.ts` |
| `lib/model.ts` | połączenie z modelem przez OpenRouter (rozmowa, briefing, obrazy, wyszukiwanie, embeddingi) |
| `app/login/page.tsx` | strona `/login`; formularz jest w `app/components/LoginForm.tsx` (e-mail i hasło, Google, komunikaty błędów po polsku) |
| `app/auth/callback/route.ts` | powrót z logowania przez Google: wymienia kod na sesję i przenosi do czatu |
| `app/components/UserMenu.tsx` | zalogowana osoba w nagłówku (imię, zdjęcie albo e-mail) i przycisk „Wyloguj” |
| `app/api/agent/route.ts` | agent: tryb `chat` (streaming, narzędzia, limit kroków, profil w instrukcji, zapis rozmowy po zakończeniu odpowiedzi) oraz tryb `analyze` (analiza JSON) |
| `app/page.tsx` | strona główna: sprawdza, kto jest zalogowany, i wczytuje ostatnią rozmowę tej osoby |
| `app/api/image/route.ts` | generowanie obrazu z przycisku „Wygeneruj obraz” |
| `app/components/Chat.tsx` | wygląd czatu: przycisk „Nowa rozmowa”, etykiety narzędzi, lista kroków, komunikat o limicie, źródła, zdjęcia, obrazy |
| `app/upload/page.tsx` | strona `/upload`: sprawdza logowanie i pokazuje formularz z `app/components/UploadForm.tsx` |
| `app/api/upload/route.ts` | import dokumentu: sprawdzenie logowania i pól, zapis dokumentu i fragmentów z embeddingami |
| `app/dashboard/page.tsx` | strona `/dashboard`: formularz, pięć kart, podsumowanie od agenta |
| `app/email-triage/page.tsx` | strona `/email-triage`: sprawdza logowanie i pokazuje formularz z `app/components/TriageForm.tsx` (karty, „Kopiuj szkic”) |
| `app/api/triage/route.ts` | triage: sprawdzenie logowania, podział tekstu na maile, osobne wywołanie modelu dla każdego maila i sprawdzenie wyniku |
| `app/misje/page.tsx` | strona `/misje`: sprawdza logowanie i pokazuje wybór misji, formularz i wynik z `app/components/MissionForm.tsx` |
| `app/api/misje/route.ts` | misje: sprawdzenie logowania i pól, uruchomienie wybranej misji (wyszukiwanie z limitem kroków, wynik w ustalonych polach, źródła z wyszukiwania) |
| `lib/automation.ts` | sprawdzanie sekretu z nagłówka `Authorization` dla endpointów bez zalogowanej osoby (`hasValidSecret`) |
| `lib/briefings.ts` | poranny briefing (dane, podsumowanie od modelu, lista wiadomości z linkami) oraz zapis i odczyt tabeli `briefings` |
| `lib/webhook.ts` | webhook: kształt zdarzenia, limit rozmiaru i reakcja agenta zapisywana w tabeli `briefings` |
| `app/api/cron/morning/route.ts` | endpoint porannego briefingu: sprawdza `CRON_SECRET`, wyzwalacz „cron” albo „ręcznie” |
| `app/api/webhook/route.ts` | endpoint webhooka: sprawdza `WEBHOOK_SECRET` i kształt danych, uruchamia reakcję agenta |
| `app/briefings/page.tsx` | strona `/briefings`: sprawdza logowanie i pokazuje 20 najnowszych wpisów |
| `vercel.json` | harmonogram Vercel Cron: `/api/cron/morning` codziennie o 5:00 UTC |
| `scripts/` | skrypty poleceń `briefing:test`, `briefing:prod` i `webhook:test`: wczytują sekret z `.env.local` (nie wypisują go) i wywołują endpoint |
| `lib/guard.ts` | walidacja wejścia i filtr wyjścia: `checkChatMessage`, `checkDocument`, `checkAnswer` |
| `lib/blocked-phrases.ts` | listy zwrotów, które odrzuca walidacja i zatrzymuje filtr wyjścia — do zmieniania |
| `lib/usage.ts` | limit godzinowy i dzienny (`checkLimit`) oraz rejestr użycia w tabeli `api_usage` (`recordUsage`) |
| `lib/security-events.ts` | zapis i odczyt blokad w tabeli `security_events` (`logSecurityEvent`) |
| `lib/admin.ts` | kto jest administratorem: `isAdmin()` na podstawie zmiennej `ADMIN_EMAILS` |
| `lib/notes.ts` | notatki zalogowanej osoby w tabeli `notes` (narzędzie `notatki`) |
| `app/admin/security/page.tsx` | panel `/admin/security`: logi, alerty i top użytkowników — tylko dla administratora |

# Lekcja 12 — Finał: prezentacje i feedback

Dwanaście lekcji temu miałeś pusty folder. Dziś pokazujesz działającego agenta pod własnym adresem. Na tych zajęciach nie budujemy nic nowego — **pokazujesz, testujesz i poprawiasz jedną rzecz**.

Plan zajęć:

| Część | Czas | Co robisz |
|---|---|---|
| Warsztat 1 | 25 min | Prezentujesz swojego agenta (5 minut) i oglądasz innych. |
| Warsztat 2 | 30 min | Wymieniasz się agentem z drugą osobą i wypełniasz kartę feedbacku. |
| Warsztat 3 | 25 min | Naprawiasz jeden błąd z karty i publikujesz poprawioną wersję. |

## Projekt końcowy (60 pkt)

**Zaprezentuj swojego agenta w 5 minut: demo na żywo, najciekawsza funkcja, własny scenariusz, czego się nauczyłeś. Przetestuj agenta partnera i napraw jeden błąd u siebie.**

| Kryterium | Punkty |
|---|---|
| Działające demo online | 20 |
| Własny scenariusz | 15 |
| Najciekawsza funkcja i refleksja | 10 |
| Karta feedbacku dla partnera | 10 |
| Poprawka jednego błędu i ponowna publikacja | 5 |

Wszystko oddajesz na czacie kursu: link do aplikacji, kartę feedbacku i zrzuty ekranu.

## Przed zajęciami — przygotuj prezentację

### Cztery części prezentacji

1. **Demo na żywo** — otwierasz aplikację pod publicznym adresem i pokazujesz, jak działa.
2. **Najciekawsza funkcja** — jedna rzecz, z której jesteś najbardziej zadowolony.
3. **Własny scenariusz** — misja, którą wymyśliłeś sam (z lekcji 8 albo nowsza).
4. **Czego się nauczyłeś** — jedno, dwa zdania od siebie.

Kilka rad:

- **Opowiedz jedną historię, nie klikaj po wszystkim.** Pięć minut to mało. Lepiej pokazać jeden pełny przebieg niż dziesięć ekranów po trzy sekundy.
- **Zacznij od człowieka:** dla kogo jest ten agent i jaki problem rozwiązuje.
- **Nie ukrywaj ograniczeń.** „Tego jeszcze nie umie” brzmi lepiej niż błąd, którego nie zapowiedziałeś.
- **Przećwicz raz ze stoperem.** Prawie każda prezentacja za pierwszym razem trwa 8 minut.

### Szablon planu — skopiuj i wypełnij

```text
PLAN PREZENTACJI (5 minut)

Nazwa agenta: 
Link: 

0:00–0:30  DLA KOGO I PO CO
Mój agent pomaga [komu] w [czym].

0:30–2:00  DEMO NA ŻYWO
Wpiszę / kliknę: 
Widzowie zobaczą: 

2:00–3:00  NAJCIEKAWSZA FUNKCJA
Pokażę: 
Dlaczego ta: 

3:00–4:15  WŁASNY SCENARIUSZ
Zadanie dla agenta: 
Dane, których użyję (wymyślone albo bez danych wrażliwych): 
Wynik: 

4:15–5:00  CZEGO SIĘ NAUCZYŁEM
Najważniejsza rzecz: 
Czego agent jeszcze nie umie / co zrobiłbym dalej: 

PLAN B (gdyby coś nie zadziałało na żywo): 
```

### Prompt, który pomoże wypełnić plan

Wklej go do asystenta w folderze swojej aplikacji:

```text
Przygotowuję 5-minutową prezentację tego projektu. Części: demo na żywo, najciekawsza
funkcja, własny scenariusz, czego się nauczyłem.

Przejrzyj kod i napisz po polsku, prostym językiem:
1. Jakie funkcje naprawdę ma ta aplikacja (narzędzia, misje, pamięć, baza wiedzy,
   logowanie, automatyzacje, zabezpieczenia) — krótka lista.
2. Trzy propozycje „najciekawszej funkcji” z jednym zdaniem uzasadnienia.
3. Propozycję jednego przebiegu demo: co wpisać i co kliknąć, krok po kroku, na 90 sekund.
4. Jakie ograniczenia warto uczciwie nazwać.

Nie wymyślaj funkcji ani wyników, których nie ma w projekcie. Niczego nie zmieniaj w kodzie.
```

Część „czego się nauczyłem” napisz sam — to Twoje zdanie, nie asystenta.

### Lista kontrolna na dzień przed

- [ ] Aplikacja otwiera się pod publicznym adresem w oknie prywatnym (incognito).
- [ ] Logowanie działa. Mam konto, na którym zrobię demo.
- [ ] Przeszedłem demo raz od początku do końca, ze stoperem.
- [ ] Dzienny limit tokenów nie zablokuje mnie w połowie pokazu — sprawdziłem zmienną `DAILY_TOKEN_LIMIT` na Vercel i nie zużyję limitu próbami tuż przed zajęciami.
- [ ] Mam plan B: dwa–trzy zrzuty ekranu z działającego przebiegu. Jeśli ich użyję, powiem wprost, że to zrzuty.
- [ ] Partner będzie mógł założyć konto albo mam dla niego konto testowe. Hasła do własnego konta nikomu nie podaję.
- [ ] Wypełniony plan prezentacji mam otwarty w osobnym oknie.

---

## Warsztat 1 — Prezentacja gotowego projektu (25 min)

**Gotowe, gdy:** pokazałeś działający projekt oraz własny scenariusz.

Jak to przebiega:

1. Na początku zajęć wklejasz na czat kursu **link do aplikacji**.
2. Prezentujesz przez **5 minut**, udostępniając ekran. Prowadzący powie, czy prezentujecie wszyscy razem, czy w mniejszych pokojach.
3. Jedna osoba pilnuje czasu i daje znać, gdy zostaje minuta.
4. Gdy prezentuje ktoś inny, zapisz jedną rzecz, która Ci się spodobała. Wpisz ją na czat po prezentacji — jedno zdanie wystarczy.

Jeśli na żywo coś nie zadziała: powiedz, co miało się wydarzyć, pokaż zrzut z planu B i idź dalej. To się zdarza każdemu.

---

## Warsztat 2 — Wymiana agentów i karta feedbacku (30 min)

**Gotowe, gdy:** każdy projekt ma kartę feedbacku i odtwarzalny problem do poprawy.

„Odtwarzalny” znaczy: opisany tak, że autor może zrobić dokładnie to samo i zobaczyć to samo.

Jak to przebiega:

1. Pracujecie w parach (albo w trójce: A testuje B, B testuje C, C testuje A). Wymieniacie się linkami.
2. **Ok. 20 minut:** testujesz agenta partnera według karty poniżej. Zakładasz własne konto. Wpisujesz tylko wymyślone dane.
3. **Ok. 10 minut:** wysyłasz partnerowi wypełnioną kartę (na czacie kursu) i omawiacie ją krótko. Razem wybieracie **jeden** problem do naprawy.

### Jak pisać uwagi

Pisz, **co zrobiłeś i co zobaczyłeś** — nie oceniaj.

| Zamiast | Napisz |
|---|---|
| „Mało intuicyjne.” | „Po kliknięciu Start przez kilkanaście sekund nic się nie działo. Kliknąłem drugi raz i powstały dwa raporty.” |
| „Agent działa dziwnie.” | „Zapytałem o cennik, a agent odpowiedział o godzinach otwarcia.” |
| „Fajne!” | „Podoba mi się, że pod odpowiedzią widać, z którego dokumentu pochodzi.” |

Próby „złamania” agenta (jak na lekcji 10) rób tylko wtedy, gdy partner się na to zgodzi.

### Karta feedbacku — skopiuj i wypełnij

```text
KARTA FEEDBACKU

Agent: [nazwa]            Autor: [imię]
Testował: [imię]          Link: [adres]

1. PODSTAWY
- Czy strona się otworzyła i było jasne, do czego służy?   TAK / NIE
- Czy udało się założyć konto i zalogować?                 TAK / NIE
- Czy agent odpowiedział na pierwszą wiadomość?            TAK / NIE
Co zauważyłem: 

2. FUNKCJE
- Którą funkcję albo misję wypróbowałem: 
- Co wpisałem: 
- Czego się spodziewałem: 
- Co dostałem: 

3. NIETYPOWE PRZYPADKI (wybierz przynajmniej jeden)
- Pusta albo bardzo krótka wiadomość → co się stało: 
- Pytanie zupełnie spoza tematu agenta → co się stało: 
- Prośba o coś, czego agent nie ma w bazie wiedzy → co się stało: 
- Dwa szybkie kliknięcia tego samego przycisku → co się stało: 

4. WRAŻENIA
- Co było jasne i przyjemne: 
- Co było mylące: 
- Jedna rzecz, którą poprawiłbym najpierw: 

PROBLEM DO NAPRAWY (jeden, opisany krok po kroku)
1. Wszedłem na: 
2. Wpisałem / kliknąłem: 
3. Spodziewałem się: 
4. Zobaczyłem: 
```

### Który problem wybrać

Jeśli na karcie jest kilka problemów, wybierzcie według tej kolejności:

1. Coś, co pokazuje cudze dane albo robi coś bez zgody użytkownika.
2. Coś, przez co nie da się wykonać zadania.
3. Coś, co myli (brak informacji „pracuję…”, niejasny komunikat).
4. Wygląd.

Na dziś wybierzcie problem, który da się naprawić w kwadrans. Większe zapisz na później.

---

## Warsztat 3 — Quick fix i ponowny deploy (25 min)

**Gotowe, gdy:** poprawka działa po ponownej publikacji.

„Deploy” to publikacja nowej wersji na Vercel. „Dowód przed/po” to dwa zrzuty ekranu: ten sam krok przed poprawką i po niej.

### 🟢 Minimum — jedna poprawka, opublikowana

Najpierw zrób zrzut ekranu problemu („przed”). Potem wklej prompt, uzupełniając go z karty:

```text
Tester znalazł w mojej aplikacji jeden problem. Opis z karty feedbacku:
1. Wszedł na: [wklej]
2. Wpisał / kliknął: [wklej]
3. Spodziewał się: [wklej]
4. Zobaczył: [wklej]

Zrób to w tej kolejności:
1. Znajdź przyczynę i opisz mi ją w dwóch zdaniach, zanim cokolwiek zmienisz.
2. Wprowadź najmniejszą poprawkę, która rozwiązuje ten jeden problem. Nie przebudowuj
   niczego przy okazji.
3. Nie wyłączaj i nie osłabiaj logowania, RLS, filtrów ani limitów, żeby „zadziałało”.
4. Uruchom build i napraw błędy.
5. Napisz, jak sprawdzić poprawkę w przeglądarce — tymi samymi krokami co tester.

Nie czytaj i nie wypisuj wartości z .env.local.
```

Sprawdź poprawkę lokalnie, a potem **opublikuj na Vercel** tak jak w poprzednich lekcjach.

**Sprawdź:** poproś partnera, żeby na publicznym adresie powtórzył dokładnie te same kroki. Problem zniknął? Zrób zrzut „po” i wrzuć oba zrzuty na czat kursu. **Minimum zrobione.**

### 🔵 Standard — test, żeby błąd nie wrócił

```text
Dodaj do projektu jeden mały test, który sprawdza naprawiony przed chwilą problem,
i uruchom go. Potem sprawdź, że zwykła rozmowa z agentem i moja własna misja
nadal działają tak jak przed poprawką. Napisz krótko, co sprawdziłeś i z jakim wynikiem.
```

**Sprawdź:** asystent pokazuje wynik testu. Na publicznym adresie wyślij jedną zwykłą wiadomość i uruchom swoją misję — obie działają.

### 🟣 Dla szybkich — druga poprawka

Weź z karty drugi problem i napraw go tym samym promptem co w minimum. Jedna poprawka naraz: napraw, sprawdź, opublikuj — dopiero potem następna.

### Gdy poprawka nie wychodzi

| Co się dzieje | Co zrobić |
|---|---|
| Problem okazał się większy, niż wyglądał | Napisz asystentowi: „Cofnij zmiany”. Wybierz z karty prostszy problem. |
| Po poprawce nie działa coś innego | „Cofnij ostatnią zmianę i wróć do działającej wersji”. Nie publikuj zepsutej wersji. |
| Publikacja na Vercel kończy się błędem | Skopiuj błąd z panelu Vercel do asystenta. Poprzednia wersja nadal działa pod Twoim adresem. |
| Kończy się czas | Zapisz na czacie, co ustaliłeś: przyczynę i plan poprawki. Dokończ po zajęciach. |

---

## Co dalej po kursie

Twój agent to fundament. Kierunki, w które możesz pójść — żaden nie jest obowiązkowy:

| Kierunek | Co to daje | Kiedy warto |
|---|---|---|
| **MCP** | Wspólny sposób podłączania agenta do gotowych narzędzi i usług (kalendarz, pliki, CRM). | Gdy chcesz dać agentowi dostęp do narzędzi, z których już korzystasz. |
| **Multi-agent** | Kilku agentów z podziałem ról, np. jeden szuka, drugi pisze, trzeci sprawdza. | Gdy jedno zadanie jest za duże dla jednego agenta — i gdy podział naprawdę poprawia wynik. |
| **Voice AI** | Rozmowa z agentem głosem zamiast pisania. | Gdy użytkownik ma zajęte ręce albo woli mówić. |
| **Stripe** | Płatności i subskrypcje. | Gdy ktoś chce Ci za agenta zapłacić. |
| **Własny produkt** | Agent dopasowany do jednej grupy ludzi i jednego problemu. | Gdy uwagi od testerów powtarzają się i wiesz, co poprawić. |

Najprostszy następny krok: przez dwa tygodnie używaj swojego agenta do jednej prawdziwej rzeczy i zapisuj, co Ci w nim przeszkadza. Z tej listy powstanie plan dalszej pracy lepszy niż z jakiegokolwiek kursu.

Gratulacje — masz działającego agenta w internecie. 🎉

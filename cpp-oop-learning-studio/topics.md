# SENG 211 C++ OOP konu listesi


Ders slaytlarında 13 ünitede toplanan 129 konu var. Liste, 17 ders PDF’indeki 670 slayta dayanıyor ve ders sırasını izliyor.

- **Seviye**, **ön koşul** ve **★ (zorlanabilirsin)** işaretleri slaytlarda yazmıyor. Bunlar benim değerlendirmem.
- **Slayt** sütunu, PDF’te slayt çerçevesinin dışındaki numarayı verir. Slaytın içindeki numara bazen farklıdır.

  **Doğrulama (23 Aralık 2026):** Her konunun slayt aralığını PDF’lerdeki slayt başlıklarıyla karşılaştırdım; değişen aralık olmadı. 670 slaydın 579’u bir konuya bağlı. Kalan 91 slayt kapak, hedefler, bölüm başlığı, özet ve alıştırma sayfası; bunlarda ayrı bir konu yok.
- Terimler, slaytlardaki gibi İngilizce bırakıldı.

## Ön koşul haritası

*Diagram: Ünite 7 ve 9, sonraki ünitelerin kapısı (Ünitelerin ön koşul haritası)*

1\. C++ söz dizimi · Lecture 1 Part 1\
2\. Değişken ve tipler · Lecture 1 Part 2 ve 2.1\
4\. Operatörler · Lecture 1 Part 4\
3\. Array ve vector · Lecture 1 Part 3\
5\. Program akışı · Lecture 1 Part 5\
6\. Fonksiyonlar · Lecture 1 Part 6\
7\. Pointer ve reference · Lecture 2\
8\. Class, object, UML · Lecture 4-5\
9\. Nesnenin yaşamı · Lecture 6\
10\. Nesne ilişkileri · Lecture 8\
11\. Inheritance · Lecture 9 Part 1 ve 1.5\
12\. Polymorphism · Lecture 10 Part 2\
13\. Tasarım ilkeleri · Lecture 12

Ok, önce çalışılması gereken üniteden sonrakine gider. Harita ana yolu gösterir; tek tek konuların ön koşulları aşağıdaki tablolarda. Pointer ve reference bilgisi sınıflardan itibaren, constructor ve destructor sırası ise ilişkilerden itibaren sürekli kullanılıyor.

## Ünite 1: C++ söz dizimi (Lecture 1 Part 1)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 1.1 | Keyword, identifier, operatör ve noktalama | Başlangıç | Yok | 3–9 | Lecture 1 Part 1 |
| 1.2 | Minimal program: main(), return ve çıkış durumu | Başlangıç | 1.1 | 10, 13–14 | Lecture 1 Part 1 |
| 1.3 | Preprocessor ve #include | Başlangıç | 1.2 | 11–12 | Lecture 1 Part 1 |
| 1.4 | Komut satırı argümanları: argc, argv | Orta | 1.2, 3.1, 7.1 | 15 | Lecture 1 Part 1 |
| 1.5 | Namespace, std:: ve using namespace | Başlangıç | 1.1 | 16–17 | Lecture 1 Part 1 |

**Kod örnekleri:** Hello, C++! programı (10), main(int argc, char\* argv\[\]) (15), score yazdıran okuma alıştırması (18).

**Kavramlar:** keyword, identifier, case-sensitive, preprocessor directive, translation unit, scope resolution operator (::).

## Ünite 2: Değişkenler, tipler ve sabitler (Lecture 1 Part 2 ve 2.1)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 2.1 | Değişken bildirimi ve initialization biçimleri | Başlangıç | 1.2 | P2: 3–6 | Lecture 1 Part 2 |
| 2.2 | Narrowing ve başlatılmamış değişken okuma | Başlangıç | 2.1 | P2: 7–8 | Lecture 1 Part 2 |
| 2.3 | İsimlendirme, block scope, global değişken, shadowing | Başlangıç | 2.1 | P2: 9–11 | Lecture 1 Part 2 |
| 2.4 | std::cin ve std::cout ile giriş/çıkış | Başlangıç | 1.5, 2.1 | P2: 12 | Lecture 1 Part 2 |
| 2.5 | Temel tipler: tam sayı, karakter, ondalıklı sayı, bool | Başlangıç | 2.1 | P2: 13–17 | Lecture 1 Part 2 |
| 2.6 | Overflow, sizeof ve std::numeric\_limits | Orta | 2.5 | P2: 18–19 | Lecture 1 Part 2 |
| 2.7 | Literal’ler, son ekler ve escape sequence | Başlangıç | 2.5 | P2.1: 5–7 | Lecture 1 Part 2.1 |
| 2.8 | const, constexpr ve #define makroları | Orta | 2.1, 1.3 | P2.1: 3–4, 8–10 | Lecture 1 Part 2.1 |

**Kod örnekleri:** int count{3.7} hatası (P2: 7), age ile shadowing (P2: 11), oda alanı hesabı (P2: 12), INT\_MAX ve UINT\_MAX taşması (P2: 18), PI makrosu ve constexpr pi karşılaştırması (P2.1: 10).

**Kavramlar:** copy, direct ve list initialization; indeterminate value, undefined behavior, scope, lifetime, signed/unsigned, std::boolalpha.

## Ünite 3: Array ve vector (Lecture 1 Part 3)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 3.1 | Built-in array: tanım, başlatma, indeks | Başlangıç | 2.1 | 3–4, 6–9 | Lecture 1 Part 3 |
| 3.2 | Sınır dışı erişim | Başlangıç | 3.1 | 10 | Lecture 1 Part 3 |
| 3.3 | İki boyutlu array | Başlangıç | 3.1 | 11 | Lecture 1 Part 3 |
| 3.4 | Array, std::array ve std::vector arasında seçim | Başlangıç | 3.1, 3.5 | 5, 18 | Lecture 1 Part 3 |
| 3.5 | std::vector: {} ve () farkı, \[\] ve at(), size(), push\_back() | Başlangıç | 3.1 | 12–17 | Lecture 1 Part 3 |
| 3.6 | İç içe vector | Orta | 3.3, 3.5 | 19 | Lecture 1 Part 3 |

**Kod örnekleri:** testScores (6–10), movieRatings\[3\]\[4\] (11), vector a{10} ve c(10) farkı (14), scores.push\_back (17), satır uzunluğu değişen ratings (19).

**Kavramlar:** contiguous storage, zero-based index, bounds checking, std::out\_of\_range, template type.

## Ünite 4: İfadeler ve operatörler (Lecture 1 Part 4)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 4.1 | Expression ve statement; unary, binary, conditional | Başlangıç | 2.1 | 3–5 | Lecture 1 Part 4 |
| 4.2 | Atama, aritmetik, ++/-- ve compound assignment | Başlangıç | 4.1 | 6–8, 10–11, 19 | Lecture 1 Part 4 |
| 4.3 | Bölme sonucu, tür dönüşümü ve static\_cast | Orta | 4.2, 2.5 | 9, 12–13 | Lecture 1 Part 4 |
| 4.4 | Karşılaştırma ve ondalıklı sayılarda eşitlik | Başlangıç | 4.1 | 14–16 | Lecture 1 Part 4 |
| 4.5 | Mantıksal operatörler ve short-circuit | Başlangıç | 4.4 | 17–18 | Lecture 1 Part 4 |
| 4.6 | Precedence ve associativity | Orta | 4.2, 4.5 | 20–22 | Lecture 1 Part 4 |

**Kod örnekleri:** ++x ve x++ sonuçları (11), static\_cast ile bölme (9), if (score = 85) hatası (14), epsilon ile karşılaştırma (15), divisor != 0 && … (18), adım adım code trace (22).

**Kavramlar:** operand, initialization ve assignment farkı, implicit/explicit conversion, prefix/postfix.

## Ünite 5: Program akışı (Lecture 1 Part 5)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 5.1 | if, if-else, else-if zinciri ve iç içe if | Başlangıç | 4.4, 4.5 | 3–9 | Lecture 1 Part 5 |
| 5.2 | switch, break ve fallthrough | Başlangıç | 5.1 | 10–13 | Lecture 1 Part 5 |
| 5.3 | Conditional operator (?:) | Başlangıç | 5.1 | 14 | Lecture 1 Part 5 |
| 5.4 | for ve range-based for | Başlangıç | 4.2, 3.5 | 15–18 | Lecture 1 Part 5 |
| 5.5 | while, do-while ve döngü seçimi | Başlangıç | 5.4 | 19–22 | Lecture 1 Part 5 |
| 5.6 | İç içe döngü, continue, break, sonsuz döngü | Başlangıç | 5.4, 5.5 | 23–27 | Lecture 1 Part 5 |

**Kod örnekleri:** harf notu zinciri (7), dangling else (9), \[\[fallthrough\]\] (12), sentinel ile okuma (19), for’u while’a çevirme (20), ilk çift sayıyı bulma (27).

**Kavramlar:** selection, repetition, off-by-one error, sentinel, pre-test/post-test.

## Ünite 6: Fonksiyonlar (Lecture 1 Part 6)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 6.1 | Tanım, çağrı ve prototype | Başlangıç | 1.2, 5.1 | 3–7 | Lecture 1 Part 6 |
| 6.2 | Çok dosyalı program: .h ve .cpp | Orta | 6.1, 1.3 | 8 | Lecture 1 Part 6 |
| 6.3 | Parametre, pass-by-value, return, void, early return | Başlangıç | 6.1 | 9–14 | Lecture 1 Part 6 |
| 6.4 | Default argument | Başlangıç | 6.3 | 15–16 | Lecture 1 Part 6 |
| 6.5 | Function overloading | Orta | 6.3 | 17–19 | Lecture 1 Part 6 |
| 6.6 | Reference ve const reference parametre | Orta | 6.3 | 20–22 | Lecture 1 Part 6 |
| 6.7 | Array ve vector’ü fonksiyona verme | Orta | 6.6, 3.1, 3.5 | 23–25 | Lecture 1 Part 6 |
| 6.8 | inline ve auto dönüş tipi | Orta | 6.2 | 26–27 | Lecture 1 Part 6 |
| 6.9 | Recursion ★ | Orta | 6.3, 5.1 | 28–30 | Lecture 1 Part 6 |

**Kod örnekleri:** circleArea (3), math\_utils.h / .cpp / main.cpp (8), addOne’ın değer ve reference sürümleri (10, 20), display(int) / display(double) (18), countLongNames (21), sum (23–25), countdown ve factorial (28–30), clamp (31).

**Kavramlar:** declaration/definition, linker, parameter/argument, alias, overload resolution, base case, recursive case.

## Ünite 7: Pointer ve reference (Lecture 2 Part 1, 2 ve 3)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 7.1 | Bellek modeli, adres (&), pointer ve dereference (\*) ★ | Orta | 2.1, 2.5 | P1: 2–12 | Lecture 2 Part 1 |
| 7.2 | Pointer’ı yönlendirme ve kopyalama; tipi ve boyutu | Orta | 7.1 | P1: 13–18, 22–23 | Lecture 2 Part 1 |
| 7.3 | nullptr, wild pointer ve dangling pointer ★ | Orta | 7.2, 2.3 | P1: 19–21, P3: 6–8 | Lecture 2 Part 1 ve 3 |
| 7.4 | string ve vector’e pointer; -> operatörü | Orta | 7.1, 3.5 | P1: 24–25, P2: 21 | Lecture 2 Part 1 ve 2 |
| 7.5 | Reference: alias, yeniden bağlanamama, pointer’dan farkı | Orta | 7.1, 6.6 | P1: 26–30 | Lecture 2 Part 1 |
| 7.6 | Pointer ve reference parametreleri | Orta | 7.5, 6.3 | P1: 31–32, P2: 10–17, 22 | Lecture 2 Part 1 ve 2 |
| 7.7 | const ve pointer: dört bildirim biçimi ★ | Orta | 7.2, 2.8 | P1: 33, P2: 3–9 | Lecture 2 Part 1 ve 2 |
| 7.8 | Range-based for’da kopya, auto& ve const auto& | Orta | 5.4, 7.5 | P2: 18–20 | Lecture 2 Part 2 |
| 7.9 | Array–pointer ilişkisi ve pointer aritmetiği ★ | İleri | 7.2, 3.1 | P1: 34–40, 43 | Lecture 2 Part 1 |
| 7.10 | `*p++` ve `(*p)++`; kimlik ve değer karşılaştırması; `char*` | İleri | 7.9 | P1: 41–42, 44 | Lecture 2 Part 1 |
| 7.11 | new/delete, delete\[\], memory leak, double delete ★ | İleri | 7.3, 7.9 | P1: 47–54, P3: 9, 11 | Lecture 2 Part 1 ve 3 |
| 7.12 | Fonksiyondan pointer döndürme ve sahiplik ★ | İleri | 7.6, 7.11 | P2: 23–24, P3: 2–5 | Lecture 2 Part 2 ve 3 |
| 7.13 | std::bad\_alloc ve RAII’ye giriş | İleri | 7.11 | P3: 10 | Lecture 2 Part 3 |

**Kod örnekleri:**

- Pointer temeli: score ve p (P1: 8–12), p ve q takip alıştırması (P1: 22–23), bütünleşik scores örneği (P1: 45–46).
- Fonksiyonlar: byValue / byPointer / byReference (P1: 31), selectOther (P1: 32), doubleData (P2: 10–16), swapInts (P2: 17), display (P2: 18–19), larger (P2: 23–24).
- Dinamik bellek: new int{10} yaşam döngüsü (P1: 48–49), owner/observer (P1: 50), çalışma anında boyutlu array (P1: 53), createArray (P3: 2–4), badResult (P3: 5), leak (P3: 9).

**Kavramlar:** dereference, reseating, aliasing, array-to-pointer conversion, one-past-the-end, std::ptrdiff\_t, null terminator, ownership, borrowed pointer, automatic ve dynamic lifetime.

RAII’nin slaytlardaki yeri tek bir cümle ve açılımından ibaret. Ayrı bir anlatımı yok.

## Ünite 8: Class, object ve temel UML (Lecture 4-5)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 8.1 | Prosedürel ve nesne yönelimli bakış; OOP’nin beş kavramı | Başlangıç | 6.1 | 3–9 | Lecture 4-5 |
| 8.2 | Class ve object; state, behavior, identity | Başlangıç | 8.1 | 10–16 | Lecture 4-5 |
| 8.3 | Sınıf yazma: data member ve member function | Başlangıç | 8.2, 6.3 | 17–20 | Lecture 4-5 |
| 8.4 | public, private ve protected’a ilk bakış | Başlangıç | 8.3 | 21–25 | Lecture 4-5 |
| 8.5 | Global, function, block ve namespace scope | Orta | 2.3, 1.5 | 27–31 | Lecture 4-5 |
| 8.6 | Class scope ve sınıf dışında fonksiyon tanımı | Orta | 8.3, 8.5 | 32–33 | Lecture 4-5 |
| 8.7 | Global, static global, static local, static data member ★ | Orta | 8.5, 8.6, 6.2 | 34–42 | Lecture 4-5 |
| 8.8 | Abstraction | Başlangıç | 8.2 | 45–46, 51 | Lecture 4-5 |
| 8.9 | Encapsulation, getter ve setter | Başlangıç | 8.4 | 47–50 | Lecture 4-5 |
| 8.10 | Information hiding ve data hiding | Orta | 8.8, 8.9 | 52–54 | Lecture 4-5 |
| 8.11 | Sınıfın sorumluluğu ve isimlendirme | Orta | 8.9 | 55–58 | Lecture 4-5 |
| 8.12 | Invariant: kurma ve koruma | Orta | 8.9, 5.1 | 43–44, 59–65 | Lecture 4-5 |
| 8.13 | UML class diagram ve C++ karşılığı | Orta | 8.4 | 26, 66–75 | Lecture 4-5 |
| 8.14 | Association, multiplicity, gereksinimden tasarıma | Orta | 8.13 | 76–80 | Lecture 4-5 |

**Kod örnekleri:** Counter (17), Room (18–20, 24–25), Animals ve UML’i (26), scope örneği number (28), namespace first ve THK (30–31), rectangle (33), static üyeli Test (35–37), getNextID (42), BankAccount (43–44, 62–64), Programmer getter/setter (49), UnsafeAccount (65).

**Kavramlar:** instance, access specifier, public interface, client code, extern, invariant, UML visibility (`+`, `-`, `#`, `~`), multiplicity (`1`, `0..1`, `0..*`, `1..*`).

## Ünite 9: Nesnenin yaşamı (Lecture 6)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 9.1 | Object lifetime ve constructor’ın görevi | Başlangıç | 8.3 | 2–8 | Lecture 6 |
| 9.2 | Default constructor, default member value, = default | Başlangıç | 9.1 | 9–13 | Lecture 6 |
| 9.3 | Parametreli constructor ve initializer list; const/reference üyeler ★ | Orta | 9.1, 7.5 | 14–18 | Lecture 6 |
| 9.4 | Birden çok constructor ve delegating constructor | Orta | 9.3, 6.5 | 30–31 | Lecture 6 |
| 9.5 | Constructor’da invariant ve yaygın hatalar | Orta | 9.3, 8.12 | 32–33 | Lecture 6 |
| 9.6 | Destructor | Orta | 9.1, 7.11 | 19–23, 25 | Lecture 6 |
| 9.7 | Yerel nesne ve üyelerin yıkılma sırası ★ | Orta | 9.6 | 24, 26–29 | Lecture 6 |
| 9.8 | this, \*this ve method chaining ★ | Orta | 8.3, 7.4, 7.5 | 34–37 | Lecture 6 |
| 9.9 | const member function ve const object | Orta | 8.3, 7.5 | 38–41 | Lecture 6 |
| 9.10 | Static data member ve static member function | Orta | 8.7, 9.8 | 42–47 | Lecture 6 |
| 9.11 | Value semantics; copy construction ve copy assignment farkı ★ | Orta | 9.3 | 48–50, 58 | Lecture 6 |
| 9.12 | Copy constructor yazma; pointer üyede derin kopya, operator= ★ | İleri | 9.11, 7.11, 9.8 | 51–57 | Lecture 6 |
| 9.13 | Lvalue, rvalue ve rvalue reference (&&) ★ | İleri | 7.5 | 61 | Lecture 6 |
| 9.14 | Move, std::move, moved-from durum, copy elision ★ | İleri | 9.12, 9.13 | 59–60, 62–68 | Lecture 6 |

**Kod örnekleri:**

- Constructor: BankAccount (7), Counter (10, 12), Line (13–14, 16), ConstRef (17–18), delegating Color (31).
- Destructor: Trace (23), account/message (24), Line (25, 28–29).
- this, const, static: Counter::increment (35, 37), Person::rename (36), BankAccount::balance (39), Ticket (44, 46).
- Copy: Playlist (49–50), Person (51, 54), Point (52–53), string\* üyeli MyClass (55–57).
- Move: vector taşıma (63), Data (66–67), Number (68).

**Kavramlar:** initialization ve assignment farkı, implicit copy constructor, self-assignment, observer/modifier, const correctness, ownership transfer.

## Ünite 10: Nesneler arası ilişkiler (Lecture 8)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 10.1 | İlişki türleri; whole, part ve ownership | Başlangıç | 8.14 | 2–6 | Lecture 8 |
| 10.2 | Association | Orta | 10.1, 7.5, 9.3 | 7–13 | Lecture 8 |
| 10.3 | Aggregation ve association’dan farkı ★ | Orta | 10.2, 3.5 | 14–21 | Lecture 8 |
| 10.4 | Composition ve sahiplik | Orta | 10.3, 9.7 | 22–28 | Lecture 8 |
| 10.5 | Dependency ve association’dan farkı | Orta | 10.2, 6.6 | 29–33 | Lecture 8 |
| 10.6 | has-a ve is-a ayrımı | Orta | 10.2–10.5 | 34–36 | Lecture 8 |
| 10.7 | Coupling | Orta | 10.5 | 37–41 | Lecture 8 |
| 10.8 | Cohesion | Orta | 8.11 | 42–45 | Lecture 8 |
| 10.9 | Doğru ilişkiyi seçme: mağaza örneği ve kontrol listesi | Orta | 10.2–10.8 | 46–49 | Lecture 8 |

**Kod örnekleri:** Student–Advisor, reference ile (7–8) ve pointer ile (10); Team–Player (16–17); Order–LineItem (23); Printer–Formatter (29, 32).

**Kavramlar:** UML çizgileri (düz çizgi, içi boş elmas, dolu elmas, kesikli ok), lifetime, ownership, low coupling, high cohesion.

## Ünite 11: Inheritance ve interface (Lecture 9 Part 1 ve 1.5)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 11.1 | Neden kalıtım? is-a cümle testi | Başlangıç | 10.6 | P1: 5–7 | Lecture 9 Part 1 |
| 11.2 | Base ve derived class: söz dizimi, UML, nesnenin içi | Orta | 11.1, 8.13 | P1: 9–13 | Lecture 9 Part 1 |
| 11.3 | protected erişim ve kalıtım modları | Orta | 11.2, 8.4 | P1: 15–17 | Lecture 9 Part 1 |
| 11.4 | Base/derived constructor ve destructor sırası | Orta | 11.2, 9.3, 9.7 | P1: 19–20 | Lecture 9 Part 1 |
| 11.5 | Redefining (hiding) ve Base::function() | Orta | 11.2, 7.5 | P1: 22–24 | Lecture 9 Part 1 |
| 11.6 | virtual, override, final ve overriding kuralları ★ | Orta | 11.5, 9.9 | P1: 26–29 | Lecture 9 Part 1 |
| 11.7 | Virtual destructor ★ | İleri | 11.6, 11.4, 7.11 | P1: 30 | Lecture 9 Part 1 |
| 11.8 | Pure virtual function ve abstract class | Orta | 11.6 | P1: 32–36 | Lecture 9 Part 1 |
| 11.9 | Interface; birden çok interface uygulama | Orta | 11.8, 10.7 | P1: 37–41 | Lecture 9 Part 1 |
| 11.10 | Kalıtım türleri: single, multilevel, hierarchical, multiple | Orta | 11.3 | P1.5: 5–7 | Lecture 9 Part 1.5 |
| 11.11 | Multilevel inheritance ve constructor zinciri | Orta | 11.4, 11.10 | P1.5: 9–12 | Lecture 9 Part 1.5 |
| 11.12 | Multiple inheritance ve kurulma sırası | İleri | 11.11 | P1.5: 14–17 | Lecture 9 Part 1.5 |
| 11.13 | Name ambiguity | İleri | 11.12, 11.5 | P1.5: 19–20 | Lecture 9 Part 1.5 |
| 11.14 | Diamond problem ★ | İleri | 11.13 | P1.5: 22–25 | Lecture 9 Part 1.5 |
| 11.15 | Virtual inheritance ★ | İleri | 11.14 | P1.5: 27–30 | Lecture 9 Part 1.5 |
| 11.16 | Multiple inheritance ne zaman kullanılmalı? | İleri | 11.9, 11.15, 10.4 | P1.5: 32 | Lecture 9 Part 1.5 |

**Kod örnekleri:**

- Part 1: Animal/Dog/Cat (5–6, 12, 16, 19–20, 22–24, 26–30), Shape/Circle/Rectangle (34–35), Printable/Report/Invoice (37–38), Printable + Savable (40), A/B çıktı sorusu (43–44).
- Part 1.5: Vehicle/Car/SportsCar (7), GuideDog zinciri (10, 12), Smartphone (15–16, 19–20), CarStereo (17), Person/Student/Faculty/TA (23–24, 27–29), A–D ve X–W çıktı soruları (34–36).

**Kavramlar:** generalization, realization, abstract/concrete class, contract, direct base, most-derived class, virtual base.

## Ünite 12: Polymorphism ve subtyping (Lecture 10 Part 2)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 12.1 | Polymorphism nedir? Compile-time ve run-time | Orta | 11.6, 6.5 | 5–6 | Lecture 10 Part 2 |
| 12.2 | Subtyping ve izin verilen dönüşümler | Orta | 11.2, 7.5 | 8–9 | Lecture 10 Part 2 |
| 12.3 | Liskov Substitution Principle’a giriş | Orta | 12.2 | 10–11 | Lecture 10 Part 2 |
| 12.4 | Static type ve dynamic type ★ | Orta | 12.2, 11.6 | 12 | Lecture 10 Part 2 |
| 12.5 | Static binding ve dynamic binding ★ | İleri | 12.4 | 14–17 | Lecture 10 Part 2 |
| 12.6 | vtable ve vptr | İleri | 12.5 | 18 | Lecture 10 Part 2 |
| 12.7 | Overload seçim sırası | Orta | 6.5, 4.3 | 20–21 | Lecture 10 Part 2 |
| 12.8 | Operator overloading ★ | İleri | 12.7, 9.8, 9.12 | 22–39 | Lecture 10 Part 2 |
| 12.9 | Function template | İleri | 6.5 | 40–47 | Lecture 10 Part 2 |
| 12.10 | Class template | İleri | 12.9, 8.3 | 48–49 | Lecture 10 Part 2 |
| 12.11 | Overloading ve template seçimi; static polymorphism sınırları | İleri | 12.8, 12.9 | 50–51 | Lecture 10 Part 2 |
| 12.12 | Dynamic polymorphism uygulamada: shape listesi, Checkout | İleri | 12.5, 11.9 | 53–56 | Lecture 10 Part 2 |
| 12.13 | Object slicing ve yaygın hatalar ★ | İleri | 12.5, 9.11, 11.7 | 58–59 | Lecture 10 Part 2 |
| 12.14 | Overloading/overriding ve static/dynamic karşılaştırması | İleri | 12.11, 12.12 | 60–62 | Lecture 10 Part 2 |

**Kod örnekleri:** feed (8), info/speak (15), kullanıcı seçimiyle Shape\* (16), print overload’ları (20–21), Vect için +, =, ==, ++ (23–33), maxOf ve flex\_max (42–45, 47), try\_swap (46), Stack\<T> (49), vector\<Shape\*> (53), PaymentMethod/Checkout (56), byValue/byReference (58), show/who çıktı sorusu (64–65).

**Kavramlar:** subtype/supertype, early/late binding, promotion, user-defined conversion, ambiguous call, template instantiation fikri, slicing.

## Ünite 13: Tasarım ilkeleri (Lecture 12)

| No | Konu | Seviye | Ön koşul | Slayt | Ders dosyası |
| --- | --- | --- | --- | --- | --- |
| 13.1 | Neden tasarım ilkeleri? Kötü tasarımın belirtileri | Orta | 10.7, 10.8 | 5–7 | Lecture 12 |
| 13.2 | Single Responsibility (SRP) | Orta | 13.1 | 9–17 | Lecture 12 |
| 13.3 | Open/Closed (OCP) | İleri | 13.1, 11.9, 12.5 | 19–25 | Lecture 12 |
| 13.4 | Substitutability (LSP) ★ | İleri | 12.3, 11.9 | 27–33 | Lecture 12 |
| 13.5 | Composition over inheritance ve delegation ★ | İleri | 10.4, 11.9 | 35–42 | Lecture 12 |
| 13.6 | Dört ilke bir arada: ReportService | İleri | 13.2–13.5 | 44–46 | Lecture 12 |
| 13.7 | Interface Segregation (ISP) | İleri | 13.4, 11.9 | 65–68 | Lecture 12 |
| 13.8 | Dependency Inversion (DIP) ★ | İleri | 13.3, 13.5 | 69–70 | Lecture 12 |
| 13.9 | Kapsamlı örnek: RPG savaş sistemi | İleri | 13.2–13.8 | 47–64, 71–76 | Lecture 12 |

**Kod örnekleri:** GradeReport ve dört sınıfa bölünmesi (11, 14–15), formatReport’tan Formatter’a (20, 22–24), Rectangle/Square (28–30), Bird/Flyer (31), LazyFormatter testi (32), Stack’in iki sürümü (36–37), Character + Movement + Weapon (40–41), ReportService (45–46), CombatSystem ve Weapon (54, 58–62), MagicSword (68).

**Kavramlar:** reason to change, variation point, behavioral contract, capability interface, delegation, over-design, high-level/low-level module.

ISP ve DIP’in ayrı bölümü yok. Yalnızca RPG örneğinin içinde anlatılıyorlar.

## Zorlanabileceğin konular

★ işaretli 27 konu aşağıda tek tek açıklanıyor. Slaytlarda böyle bir işaret yok. Bu seçim benim değerlendirmem; konunun yapısına ve slaytlardaki uyarılara dayanıyor.

| No | Konu | Neden zor? |
| --- | --- | --- |
| 6.9 | Recursion | Her çağrı, küçük çağrının sonucunu bekler. Dönüş sırasını ve base case’i birlikte takip etmek gerekir. |
| 7.1 | Adres, pointer ve dereference | `*` ve `&` bildirimde ve ifadede farklı anlam taşır. Pointer’ın kendi adresi de vardır. |
| 7.3 | nullptr, wild ve dangling pointer | Null olmayan bir pointer da geçersiz olabilir. Hata her çalıştırmada görünmez. |
| 7.7 | const ve pointer | `const`, hedefi mi pointer’ı mı koruyor sorusu `*` işaretine göre yerine bağlıdır. Dört biçim birbirine çok benzer. |
| 7.9 | Array–pointer ve pointer aritmetiği | `p + 1` bir byte değil, bir eleman ilerler. Array’in sonundaki sınır adresi okunamaz. |
| 7.11 | new/delete ve memory leak | Her `new` için tam bir doğru `delete` gerekir. Unutmak da iki kez silmek de derleyicinin yakalamadığı hatalardır. |
| 7.12 | Fonksiyondan pointer döndürme | Dönen adresin geçerliliği, nesnenin nerede oluşturulduğuna bağlıdır. Kimin sileceği kodda yazmaz. |
| 8.7 | Global ve static değişkenler | Aynı `static` kelimesi dosyada, fonksiyonda ve sınıfta farklı iş yapar. |
| 9.3 | Initializer list | İlk değer verme ile atama birbirine benzer. const ve reference üyelerde yalnızca ilki çalışır. |
| 9.7 | Yıkılma sırası | Destructor çağrıları kodda görünmez. Sıra, kurulmanın tersidir ve scope’a bağlıdır. |
| 9.8 | this ve method chaining | `this` pointer, `*this` nesnenin kendisidir. Zincirin çalışması reference döndürmeye bağlıdır. |
| 9.11 | Copy construction ve copy assignment | `=` işareti yeni nesnede constructor, var olan nesnede assignment çağırır. |
| 9.12 | Derin kopya | Pointer’ı kopyalamak veriyi kopyalamaz. Self-assignment ve eski belleğin silinmesi de düşünülmelidir. |
| 9.13 | Lvalue, rvalue ve && | Ayrım değişkene değil ifadeye aittir. `&&` burada mantıksal VE değildir. |
| 9.14 | Move ve copy elision | `std::move` tek başına bir şey taşımaz. Derleyici bazı kopya ve taşımaları hiç yapmaz. |
| 10.3 | Aggregation ve association farkı | İkisi C++’ta aynı kodla yazılabilir. Fark, ilişkinin anlamındadır. |
| 11.6 | virtual, override, final | İmzadaki küçük bir fark, override yerine yeni bir fonksiyon oluşturur. `override` yazılmazsa hata gizli kalır. |
| 11.7 | Virtual destructor | Eksikliği derlemeyi durdurmaz. Base pointer ile silmede tanımsız davranış oluşur. |
| 11.14 | Diamond problem | Tek nesnenin içinde aynı base’den iki kopya bulunur ve bunlar farklı değer taşıyabilir. |
| 11.15 | Virtual inheritance | Ortak base’i ara sınıflar değil, en alttaki sınıf kurar. Ara sınıfların çağrısı yok sayılır. |
| 12.4 | Static ve dynamic type | Aynı ifadenin iki tipi vardır: kodda yazan tip ve çalışma anındaki gerçek nesne. |
| 12.5 | Static ve dynamic binding | Aynı reference üzerinden yapılan iki çağrı farklı kuralla seçilebilir. Sonuç, fonksiyonun virtual olup olmadığına bağlıdır. |
| 12.8 | Operator overloading | Operatörün aslında bir fonksiyon çağrısı olduğunu görmek gerekir. this, reference ve dönüş tipi birlikte kullanılır. |
| 12.13 | Object slicing | Kod derlenir ve çalışır, ama değerle geçirilen nesnenin derived kısmı kaybolur. |
| 13.4 | Substitutability (LSP) | Gerçek hayattaki is-a yeterli değildir. Square/Rectangle derlenir ama base sınıfın sözünü bozar. |
| 13.5 | Composition over inheritance | İki çözüm de çalışır. Doğru seçim, hangi davranışın dışarı açıldığına bakmayı gerektirir. |
| 13.8 | Dependency Inversion (DIP) | Bağımlılığın yönü tersine çevrilir. Slaytlarda yalnızca iki slaytlık bir örnekle ve kodsuz anlatılıyor. |

## Listeye almadıklarım

**Syllabus’ta var, slaytı yok:** Strategy, Observer, Factory ve Composite/Decorator (13. ve 15. hafta). Slaytları gelince eklenebilir.

**Lab ve quiz belgelerinde var, ders slaytlarında anlatılmıyor:**

- CMake, Visual Studio/Xcode kurulumu ve debugger (Lab 1)
- Compiler ve linker hatalarını ayırt etme, #pragma once, AddressSanitizer (Lab 2)
- std::unique\_ptr ve std::make\_unique (Lab 2)
- Adıyla Rule of Zero (Lab 5). Syllabus’ta ve vize çalışma sorularında da geçiyor. Lecture 6’nın 69. slaytında adı verilmeden yalnızca bir kontrol sorusu olarak duruyor.

Bu konular sınavda çıkabilir: Lab Quiz 1’de unique\_ptr ve linker soruları var.

**Eksik dosyalar:** Aşağıdakiler zip’te yok. İçeriklerini bilmiyorum ve tahmin yürütmüyorum. Listedeki hiçbir konu bunlara dayanmıyor.

| Dosya | Durum |
| --- | --- |
| Lecture 3 | EKSİK, kapsamı bilinmiyor |
| Lecture 7 | EKSİK, kapsamı bilinmiyor |
| Lecture 10 Part 1 | EKSİK, kapsamı bilinmiyor |
| Lecture 11 | EKSİK, kapsamı bilinmiyor |
| Lab 4 ders notu | EKSİK, kapsamı bilinmiyor |
| Lab 7 ve Lab 8 | EKSİK, kapsamı bilinmiyor |

Numaralar, elimdeki dosyaların adlarındaki boşluklardan çıkıyor. Bu dosyaların gerçekten var olup olmadığını hocandan veya ders sayfasından doğrulaman gerekir. Lab 7 ve Lab 8’in adı Quiz 3 çalışma kâğıdında geçiyor.

**Quiz 3 kapsamı:** Çalışma kâğıdı function overloading, operator overloading ve template’lerin Quiz 3’te olmadığını söylüyor.

## Slaytlarda dikkat edilecek kodlar

İlk listede dört hata vardı. Bütün kod slaytlarını yeniden taradığımda beş hata daha buldum. Hepsini g++ ile C++20 modunda denedim: 4 numara dışındakiler slayttaki haliyle derlenmiyor, düzeltilmiş halleri derlenip çalışıyor. Kodlar yalnızca ilgili kısmı gösterir.

### 1. Vect: default constructor ve print() eksik

Lecture 10 Part 2, slayt 23–31 ve 33 (konu 12.8)

Slayttaki kod:

```cpp
class Vect {
    int x, y;
public:
    Vect(int a, int b): x(a), y(b) {}
    ~Vect() = default;
    void operator=(const Vect& r);
    Vect operator+(const Vect& r);
};
Vect Vect::operator+(const Vect& r) {
    Vect temp;                    // hata
    ...
}
void Vect::print() { ... }        // hata
Vect o1(1,2), o2(3,4), o3;        // hata: o3
```

Düzeltilmiş kod:

```cpp
class Vect {
    int x, y;
public:
    Vect(): x(0), y(0) {}         // eklendi
    Vect(int a, int b): x(a), y(b) {}
    ~Vect() = default;
    void operator=(const Vect& r);
    Vect operator+(const Vect& r);
    void print();                 // eklendi
};
```

**Neden:** Sınıfa parametreli bir constructor yazılınca derleyici default constructor’ı kendisi üretmez. Bu yüzden `Vect temp;` ve `o3` kurulamaz. Ayrıca `print()` sınıfın dışında tanımlanmış, ama sınıfın içinde bildirilmemiş. Bu ikinci sorunu ilk listede atlamıştım.

### 2. Line: Line(double) bildirilmemiş

Lecture 6, slayt 28–29 (konu 9.7)

Slayttaki kod:

```cpp
class Line {
  public:
    void setLength( double len );
    double getLength( void );
    Line();   // constructor
    ~Line() { cout << "An object with length " << length << " is out!" << endl; }
  private:
    double length;
};
Line line1, line2(10.0);          // hata: line2
```

Düzeltilmiş kod:

```cpp
class Line {
  public:
    void setLength( double len );
    double getLength( void );
    Line(): length(0.0) {}
    Line(double len): length(len) {}   // eklendi
    ~Line() { cout << "An object with length " << length << " is out!" << endl; }
  private:
    double length;
};
```

**Neden:** `line2(10.0)` bir `double` alan constructor ister, ama sınıfta yalnızca parametresiz olan var. `length(0.0)` ise `line1` okunmadan önce belirli bir değer alsın diye eklendi. Slayttaki çıktı kutusunda ilk “Length of line1” satırı da eksik. Yıkılma sırası (önce 10, sonra 6) doğru.

### 3. Counter: değişken adı uyuşmuyor

Lecture 4-5, slayt 41 (konu 8.7)

Slayttaki kod:

```cpp
static int Counter = 0; // file private

void increaseCounter() {
    fileCounter++;                // hata
    cout << "file1.cpp: Counter = " << Counter << endl;
}
```

Düzeltilmiş kod:

```cpp
static int Counter = 0; // file private

void increaseCounter() {
    Counter++;
    cout << "file1.cpp: Counter = " << Counter << endl;
}
```

**Neden:** `fileCounter` adlı bir değişken hiçbir yerde bildirilmemiş.

### 4. o1 + o2 + o3 yanlış gruplanmış

Lecture 10 Part 2, slayt 31 (konu 12.8)

Slayttaki açılım:

```cpp
o1 + o2 + o3;
o1.operator+((o2.operator+(o3)));     // o1 + (o2 + o3)
```

Doğru açılım:

```cpp
o1 + o2 + o3;
(o1.operator+(o2)).operator+(o3);     // (o1 + o2) + o3
```

**Neden:** `+` soldan sağa gruplanır; Lecture 1 Part 4, slayt 21 de bu kuralı anlatıyor. Slayttaki satır derlenir ve `Vect` toplamında aynı sayıyı verir, ama derleyicinin yaptığı çağrı bu değildir. Aynı slayttaki `o1 = o2 = o3` açılımı doğrudur, çünkü `=` sağdan gruplanır.

### 5. std:cin ve std:cout: tek iki nokta (yeni)

Lecture 4-5, slayt 29 (konu 8.5)

```cpp
using std:cin;                    // slayt, hata
std:cout << i; // OK!             // slayt, hata

using std::cin;                   // doğru
std::cout << i;                   // doğru
```

**Neden:** Scope operatörü `::` olmalı. Slayt bu satırı “OK!” diye işaretlemiş, ama tek `:` ile derlenmez.

### 6. SetupSystem: büyük harf (yeni)

Lecture 4-5, slayt 42 (konu 8.7)

```cpp
SetupSystem();//System is running.   // slayt, hata

setupSystem();//System is running.   // doğru
```

**Neden:** C++ büyük-küçük harfe duyarlıdır ve fonksiyonun adı `setupSystem`. Ayrıca ilk çağrı yalnızca “Doing initialization...” değil, ardından “System is running.” satırını da yazdırır.

### 7. balance(): yorum işareti ters (yeni)

Lecture 6, slayt 39 (konu 9.9)

```cpp
return balance_; \\ Can not change balance_   // slayt, hata

return balance_; // Can not change balance_   // doğru
```

**Neden:** C++’ta satır yorumu `//` ile başlar, `\\` ile değil.

### 8. nextId\_: inline eksik (yeni)

Lecture 6, slayt 44 ve 46 (konu 9.10)

```cpp
static int nextId_{0};            // slayt, hata

inline static int nextId_{0};     // doğru (C++17 ve sonrası)
```

**Neden:** const olmayan bir static üyeye sınıfın içinde değer vermek için `inline` gerekir. Lab 5 notları da aynı kuralı yazıyor. Diğer yol, sınıfta `static int nextId_;` bırakıp dışarıda `int Ticket::nextId_{0};` yazmaktır.

### 9. “unequal: kapanmayan tırnak (yeni)

Lecture 10 Part 2, slayt 32 (konu 12.8)

```cpp
cout << "unequal: << endl;        // slayt, hata

cout << "unequal" << endl;        // doğru
```

**Neden:** String literal kapanmadığı için satırın geri kalanı metnin parçası sayılır.

### Anlatımda dikkat edilecek üç yer

- **Lecture 6, slayt 37:** `*this` için “adress of object itself” yazıyor. Adres olan `this`’tir; `*this` nesnenin kendisidir.
- **Lecture 6, slayt 65:** Taşımanın yalnızca isimsiz nesnelerde olduğunu söylüyor. Slayt 63 ve 68 ise `std::move` ile isimli nesneden taşımayı gösteriyor.
- **Lecture 6, slayt 67:** `Data d2 = std::move(createData());` satırını açıklarken `d1` yazıyor; kurulan nesne `d2`.

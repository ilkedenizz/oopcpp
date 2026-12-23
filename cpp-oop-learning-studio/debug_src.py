"""Hata Avı alıştırmaları. Kodlar slaytlardaki hâlleriyle; `bad` her hatanın geçtiği satırları listeler.
Neden metni topics.md içindeki doğrulanmış açıklamadan alınır."""
D = [
dict(n=1, title="Vect toplama", goal="İki `Vect` nesnesini toplayıp sonucu `o3`'e koymak ve yazdırmak.",
note="Kod, slayt 23–33 arasındaki parçaların birleşmiş hâlidir.",
code='''#include <iostream>
using namespace std;

class Vect {
    int x, y;
public:
    Vect(int a, int b): x(a), y(b) {}
    ~Vect() = default;
    void operator=(const Vect& r);
    Vect operator+(const Vect& r);
};

Vect Vect::operator+(const Vect& r) {
    Vect temp;
    temp.x = x + r.x;
    temp.y = y + r.y;
    return temp;
}
void Vect::operator=(const Vect& r) {
    x = r.x;
    y = r.y;
}
void Vect::print() {
    cout << x << "/" << y << endl;
}

int main() {
    Vect o1(1,2), o2(3,4), o3;
    o3 = o1 + o2;
    o3.print();
    return 0;
}''',
bad=[["    Vect temp;","    Vect o1(1,2), o2(3,4), o3;"],["void Vect::print() {"]],
hints=["Burada iki ayrı sorun var. Sınıfın içinde yazanlarla dışarıda kullanılanları karşılaştır.",
"Parametreli bir constructor yazınca derleyici hangi constructor'ı üretmeyi bırakır? Sınıfın içinde bildirilmeyen bir üye fonksiyon var mı?"],
ask="İki sorunu birlikte hangisi çözer?",
opts=["Sınıfa `Vect(): x(0), y(0) {}` ve `void print();` eklemek","`Vect temp;` yerine `Vect temp();` yazmak","`x` ve `y`'yi public yapmak","`~Vect() = default;` satırını silmek"],
why=["","`Vect temp();` bir nesne değil, fonksiyon bildirimi olur. `print` sorunu da kalır.","Erişim sorunu yok. `operator+` zaten sınıfın üyesi.","Destructor'ın bu hatayla ilgisi yok."],
fixed='''#include <iostream>
using namespace std;

class Vect {
    int x, y;
public:
    Vect(): x(0), y(0) {}
    Vect(int a, int b): x(a), y(b) {}
    ~Vect() = default;
    void operator=(const Vect& r);
    Vect operator+(const Vect& r);
    void print();
};

Vect Vect::operator+(const Vect& r) {
    Vect temp;
    temp.x = x + r.x;
    temp.y = y + r.y;
    return temp;
}
void Vect::operator=(const Vect& r) {
    x = r.x;
    y = r.y;
}
void Vect::print() {
    cout << x << "/" << y << endl;
}

int main() {
    Vect o1(1,2), o2(3,4), o3;
    o3 = o1 + o2;
    o3.print();
    return 0;
}''', out="4/6"),
dict(n=2, title="Line nesneleri", goal="Biri boş, biri uzunluğu 10 olan iki `Line` nesnesi oluşturmak ve yıkılma sırasını görmek.",
code='''#include <iostream>
using namespace std;

class Line {
  public:
    void setLength( double len );
    double getLength( void );
    Line();   // constructor
    ~Line() { cout << "An object with length " << length << " is out!" << endl; }
  private:
    double length;
};
void Line::setLength(double len) {
    length = len;
}
double Line::getLength(void) {
    return length;
}

int main() {
    Line line1, line2(10.0);
    cout << "Length of line1: " << line1.getLength() << endl;
    cout << "Length of line2: " << line2.getLength() << endl;
    line1.setLength(6.0);
    cout << "Length of line1: " << line1.getLength() << endl;
    return 0;
}''',
bad=[["    Line line1, line2(10.0);","    Line();   // constructor"]],
hints=["Nesnelerin nasıl oluşturulduğuna ve sınıfın hangi constructor'ları sunduğuna bak.",
"`line2` parantez içinde bir değerle kuruluyor. Bu değeri kabul eden bir constructor var mı?"],
ask="Hangi değişiklik `line2(10.0)` satırını geçerli yapar?",
opts=["Sınıfa `Line(double len): length(len) {}` eklemek","`length` üyesini public yapmak","`line2(10.0)` yerine `line2 = 10.0` yazmak","`setLength`'i `const` yapmak"],
why=["","Üye public olsa da `10.0` alan bir constructor yine yoktur.","`line2` bu satırda oluşuyor; yine `double` alan bir constructor gerekir.","`setLength` nesneyi değiştirir, const olamaz. Üstelik nesne kurulduktan sonra çağrılır."],
fixed='''#include <iostream>
using namespace std;

class Line {
  public:
    void setLength( double len );
    double getLength( void );
    Line(): length(0.0) {}
    Line(double len): length(len) {}
    ~Line() { cout << "An object with length " << length << " is out!" << endl; }
  private:
    double length;
};
void Line::setLength(double len) {
    length = len;
}
double Line::getLength(void) {
    return length;
}

int main() {
    Line line1, line2(10.0);
    cout << "Length of line1: " << line1.getLength() << endl;
    cout << "Length of line2: " << line2.getLength() << endl;
    line1.setLength(6.0);
    cout << "Length of line1: " << line1.getLength() << endl;
    return 0;
}''', out='''Length of line1: 0
Length of line2: 10
Length of line1: 6
An object with length 10 is out!
An object with length 6 is out!'''),
dict(n=3, title="Dosyaya özel sayaç", goal="Yalnızca `file1.cpp` içinden görünen bir sayacı artırıp yazdırmak.",
code='''// file1.cpp
#include <iostream>
using namespace std;

// Counter is only visible in file1.cpp
static int Counter = 0; // file private

void increaseCounter() {
    fileCounter++;
    cout << "file1.cpp: Counter = "
         << Counter << endl;
}''',
bad=[["    fileCounter++;"]],
hints=["Fonksiyonda kullanılan her adın bildirildiği satırı bul.","Bir ad, bildirildiği yazımla kullanılmıyor."],
ask="Doğru düzeltme hangisi?",
opts=["`fileCounter++;` yerine `Counter++;` yazmak","`static` kelimesini silmek","`increaseCounter`'ı `static` yapmak","`Counter`'ı `const` yapmak"],
why=["","`static` yalnızca görünürlüğü etkiler; `fileCounter` yine tanımsız kalır.","Fonksiyonun görünürlüğü değişir, eksik ad değişmez.","const değişken artırılamaz; ayrıca `fileCounter` yine tanımsızdır."],
fixed='''// file1.cpp
#include <iostream>
using namespace std;

// Counter is only visible in file1.cpp
static int Counter = 0; // file private

void increaseCounter() {
    Counter++;
    cout << "file1.cpp: Counter = "
         << Counter << endl;
}''', tail="\nint main(){increaseCounter();increaseCounter();}", outnote="`increaseCounter()` iki kez çağrıldığında:", out="file1.cpp: Counter = 1\nfile1.cpp: Counter = 2"),
dict(n=4, title="Zincirleme işlemlerin açılımı", goal="Derleyicinin zincirleme `+` ve `=` ifadelerini hangi fonksiyon çağrılarına çevirdiğini göstermek.",
note="Bu kod derlenir. Hata, slaytın verdiği açıklamada: iki açılımdan biri derleyicinin yaptığı çağrı değil.", compiles=True,
code='''o1 + o2 + o3;
o1.operator+((o2.operator+(o3)));

o1 = o2 = o3;
o1.operator=((o2.operator=(o3)));''',
bad=[["o1.operator+((o2.operator+(o3)));"]],
hints=["Her operatörün hangi yönden gruplandığını hatırla. (Konu 4.5)","`a - b - c` ifadesinde hangi çıkarma önce yapılır? `+` da aynı yönde gruplanır."],
ask="`o1 + o2 + o3` için derleyicinin yaptığı çağrı hangisi?",
opts=["`(o1.operator+(o2)).operator+(o3)`","`o3.operator+(o2.operator+(o1))`","`o1.operator+(o2, o3)`","`(o2.operator+(o3)).operator+(o1)`"],
why=["","Toplama sağdaki nesneden başlamaz.","`operator+` üye fonksiyonu tek parametre alır.","İlk işlem `o1 + o2`'dir; `o2 + o3` değil."],
fixed='''o1 + o2 + o3;
(o1.operator+(o2)).operator+(o3);

o1 = o2 = o3;
o1.operator=((o2.operator=(o3)));''',
head='''#include <iostream>
#include <string>
struct V{ std::string s; V operator+(const V& r) const { return V{"("+s+"+"+r.s+")"}; } V& operator=(const V& r){ s=r.s; return *this; } V(std::string t):s(t){} V(const V&)=default; };
int main(){ V o1{"o1"},o2{"o2"},o3{"o3"};
std::cout<<(o1+o2+o3).s<<'\\n'<<((o1.operator+(o2)).operator+(o3)).s<<'\\n'<<(o1.operator+((o2.operator+(o3)))).s<<'\\n';
''', tail="\n}", outnote="Gruplamayı kaydeden bir denemede ifade, doğru açılım ve slaytın açılımı sırayla şunu verdi:", out="((o1+o2)+o3)\n((o1+o2)+o3)\n(o1+(o2+o3))"),
dict(n=5, title="Namespace kullanımı", goal="Klavyeden bir sayı okuyup yazdırmak; `cin` için `using`, `cout` için tam ad kullanmak.",
note="Slayttaki `cout << i; // error!` satırı bilerek yanlış bir örnek. Burada yorum satırı yapıldı; aradığın hata o değil.",
code='''#include <iostream>
using std:cin;

int main()
{
    int i;
    cin >> i;
    // cout << i;   // error!
    std:cout << i;  // OK!
    return 0;
}''',
bad=[["using std:cin;"],["    std:cout << i;  // OK!"]],
hints=["Aynı yazım hatası iki satırda geçiyor.","Namespace içindeki bir ada hangi operatörle ulaşılır?"],
ask="Hangisi doğru yazımdır?",
opts=["`using std::cin;` ve `std::cout << i;`","`using std.cin;` ve `std.cout << i;`","`using std->cin;` ve `std->cout << i;`","`using cin;` ve `cout << i;`"],
why=["","`.` bir nesnenin üyesine ulaşır; `std` ise bir namespace'tir.","`->` pointer üzerinden üyeye ulaşır.","Hangi namespace'ten geldiği söylenmeyen adlar bulunamaz."],
fixed='''#include <iostream>
using std::cin;

int main()
{
    int i;
    cin >> i;
    // cout << i;   // error!
    std::cout << i;  // OK!
    return 0;
}''', stdin="7", outnote="Girdi 7 olduğunda:", out="7",
extra="Fonksiyonun içindeki `std:` derleyiciye bir etiket (label) gibi görünür. Bu yüzden hata mesajı `:` işaretinden değil, `cout`'tan söz eder."),
dict(n=6, title="Bir kez başlatma", goal="Başlatma mesajını yalnızca ilk çağrıda, çalışma mesajını her çağrıda yazdırmak.",
code='''#include <iostream>
using namespace std;

void setupSystem() {
    static bool initialized = false;

    if (!initialized) {
        cout << "Doing initialization...\\n";
        initialized = true;
    }
    cout << "System is running.\\n";
}

int main() {
    setupSystem();//Doing initialization...
    setupSystem();//System is running.
    SetupSystem();//System is running.
    return 0;
}''',
bad=[["    SetupSystem();//System is running."]],
hints=["`static` satırında sorun yok. Çağrılara tek tek bak.","C++ `score` ile `Score`'u aynı ad saymaz."],
ask="Doğru düzeltme hangisi?",
opts=["Üçüncü çağrıyı `setupSystem();` yapmak","`initialized` değişkeninden `static`'i silmek","Fonksiyonun dönüş tipini `bool` yapmak","Üçüncü çağrının başına `std::` eklemek"],
why=["","O zaman başlatma her çağrıda tekrarlanır; yazım hatası da kalır.","Dönüş tipi adın yazımını düzeltmez.","Fonksiyon `std` içinde değil, bu dosyada."],
fixed='''#include <iostream>
using namespace std;

void setupSystem() {
    static bool initialized = false;

    if (!initialized) {
        cout << "Doing initialization...\\n";
        initialized = true;
    }
    cout << "System is running.\\n";
}

int main() {
    setupSystem();//Doing initialization...
    setupSystem();//System is running.
    setupSystem();//System is running.
    return 0;
}''', out="Doing initialization...\nSystem is running.\nSystem is running.\nSystem is running."),
dict(n=7, title="const balance()", goal="Bakiyeyi değiştirmeden okuyan ve bakiyeyi artıran iki üye fonksiyon yazmak.",
note="Slayt yalnızca iki fonksiyonu gösteriyor; sınıfın sonundaki private bölümü tamamlamak için ben ekledim.",
code='''class BankAccount {
public:
    int balance() const {
        return balance_; \\\\ Can not change balance_
    }
    void deposit(int amount) {
        balance_ += amount;
    }
private:
    int balance_{0};
};''',
bad=[["        return balance_; \\\\ Can not change balance_"]],
hints=["Fonksiyonların mantığı doğru. Yazım kurallarına bak.","Derleyici bir satırı açıklama saymıyor ve kod gibi okumaya çalışıyor."],
ask="Doğru düzeltme hangisi?",
opts=["`\\\\` yerine `//` yazmak","`balance()` sonundaki `const`'u silmek","`return` satırını `deposit` içine taşımak","`balance_`'ı public yapmak"],
why=["","const doğru yerde: fonksiyon yalnızca okuyor.","`balance()` o zaman değer döndürmez.","Üye fonksiyon private veriye zaten erişebilir."],
fixed='''class BankAccount {
public:
    int balance() const {
        return balance_; // Can not change balance_
    }
    void deposit(int amount) {
        balance_ += amount;
    }
private:
    int balance_{0};
};''', head="#include <iostream>\n", tail="\nint main(){BankAccount a;a.deposit(100);std::cout<<a.balance();}", outnote="100 yatırılıp bakiye yazdırıldığında:", out="100"),
dict(n=8, title="Ortak bilet sayacı", goal="Her `Ticket`'a sıradaki numarayı vermek; sayacı bütün nesneler paylaşsın.",
code='''class Ticket {
public:
    Ticket() : id_{++nextId_} {}
    int id() const { return id_; }
    static int createdCount() {
        return nextId_;
    }
private:
    int id_;
    static int nextId_{0};
};''',
bad=[["    static int nextId_{0};"]],
hints=["Constructor ve fonksiyonlar doğru. Üyelerin bildirimlerine bak.","const olmayan bir static üyeye sınıfın içinde ilk değer vermek için ne gerekir?"],
ask="Doğru düzeltme hangisi?",
opts=["`inline static int nextId_{0};`","`int nextId_{0};`","`static int nextId_{0}` satırını constructor'ın içine taşımak","`static const int nextId_{0};`"],
why=["","O zaman her nesnenin kendi sayacı olur ve bütün biletler 1 numarayı alır.","Yerel değişken olur; `createdCount()` ona ulaşamaz.","Derlenen bir bildirimdir, ama const sayaç artırılamaz."],
fixed='''class Ticket {
public:
    Ticket() : id_{++nextId_} {}
    int id() const { return id_; }
    static int createdCount() {
        return nextId_;
    }
private:
    int id_;
    inline static int nextId_{0};
};''', head="#include <iostream>\n", tail='\nint main(){Ticket a,b,c;std::cout<<a.id()<<" "<<b.id()<<" "<<c.id()<<" / "<<Ticket::createdCount();}', outnote="Üç bilet oluşturulup numaraları ve toplam yazdırıldığında:", out="1 2 3 / 3"),
dict(n=9, title="Eşitlik karşılaştırması", goal="İki `Vect` eşitse \"equal\", değilse \"unequal\" yazdırmak.",
note="`Vect` sınıfının ve `operator==`'in tanımı slaytta doğru; burada yalnızca kullanım bölümü var.",
code='''int main() {
    Vect o1(1,2), o2(3,4);
    if (o1==o2)
        cout << "equal" << endl;
    else
        cout << "unequal: << endl;
    return 0;
}''',
bad=[['        cout << "unequal: << endl;']],
hints=["Karşılaştırma doğru. Yazdırılan metinlere bak.","Her string literal'in bir başı ve bir sonu olmalı."],
ask="Doğru düzeltme hangisi?",
opts=["`cout << \"unequal\" << endl;`","`cout << unequal << endl;`","`cout << 'unequal' << endl;`","`cout << \"unequal: << endl\";`"],
why=["","Tırnaksız `unequal`, bildirilmemiş bir değişken adı sayılır.","Tek tırnak tek karakter içindir.","Derlenir, ama `<< endl` ekrana metin olarak yazılır."],
fixed='''int main() {
    Vect o1(1,2), o2(3,4);
    if (o1==o2)
        cout << "equal" << endl;
    else
        cout << "unequal" << endl;
    return 0;
}''', head='''#include <iostream>
using namespace std;
class Vect{int x,y;public:Vect(int a,int b):x(a),y(b){} bool operator==(const Vect& r){return (this->x==r.x)&&(this->y==r.y);}};
''', out="unequal"),
]

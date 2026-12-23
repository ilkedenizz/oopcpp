"""Çıktısı olmayan 31 kod parçasının nasıl denendiği. Gösterilen parça değişmez; yalnızca deneme sırasında
önüne/arkasına en az bildirim eklenir. TEK: parça olduğu gibi derlenir. BAGLAM: (önce, sonra) ile derlenir.
SEMA: C++ değildir (cümle, UML, tablo, ... içeren sözde kod); derlenmez."""
M='int main() {\n'
TEK={'1.1','1.3','1.4','8.10','8.13','12.11'}
BAGLAM={
 '2.8':('int readLimit() { return 5; }\n',''),
 '3.2':(M,'\n}'),
 '7.3':(M,'\n}'),
 '7.13':('int main() { int count{3};\n','\n}'),
 '8.1':('class Account { public: void deposit(int) {} };\nvoid deposit(int& b, int x) { b += x; }\nint main() { int balance{0}; Account savings;\n','\n}'),
 '8.8':('class Account { public: void deposit(int) {} int balance() { return 0; } };\nint main() { Account savings;\n','\n}'),
 '10.7':('class Gateway { public: void charge(int) {} };\nint main() { Gateway gateway; int total{1};\n','\n}'),
 '11.1':('class Animal { };\nclass Engine { };\n',''),
 '11.10':('class Animal { };\nclass Phone { };\nclass Camera { };\n',''),
 '11.16':('class Phone { };\nclass Camera { };\n',''),
 '12.1':('void print(int) {}\nvoid print(double) {}\nclass Animal { public: virtual ~Animal() = default; virtual void speak() {} };\nclass Dog : public Animal { };\nint main() { Dog dog;\n','\n}'),
 '13.6':('struct Report { std::string s; int a; };\nclass Formatter { public: virtual ~Formatter() = default; virtual std::string format(const Report&) const = 0; };\nclass Store { public: virtual ~Store() = default; virtual void save(const std::string&) const = 0; };\nclass GradeCalculator { public: int average(const std::vector<int>&) const { return 0; } };\n',''),
}
SEMA={'8.11','8.14','10.1','10.6','10.8','10.9','12.3','12.6','12.14','13.1'}
OZEL={'4.1','6.2','6.4'}      # 4.1 üç ayrı ifade, 6.2 üç ayrı dosya, 6.4 biri geçerli biri geçersiz iki satır

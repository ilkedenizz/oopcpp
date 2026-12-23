#include <stdlib.h>
#include <string.h>
#include <stdio.h>
__attribute__((import_module("ders"),import_name("firlatildi"))) void ders_throw(void);
__attribute__((constructor)) static void akis(void){setvbuf(stdout,0,_IONBF,0);}
void* __cxa_allocate_exception(unsigned long n){char*p=malloc(n+64);memset(p,0,n+64);return p+64;}
void __cxa_free_exception(void*p){}
void __cxa_throw(void*p,void*t,void*d){ders_throw();abort();}
/* Sonsuz recursion, tarayıcı sekmesini çökertmeden durdurulsun: her 200 fonksiyon girişinde bir, sayfa çağrı derinliğine bakar */
__attribute__((import_module("ders"),import_name("derinlik"))) void ders_depth(void);
static unsigned giris;
void __cyg_profile_func_enter_bare(void){if(++giris%200==0)ders_depth();}

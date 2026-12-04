#include <unistd.h>
#include <limits.h>
#include <stdio.h>
int main(void){
 char path[PATH_MAX+1];ssize_t n=readlink("/proc/self/exe",path,PATH_MAX);
 if(n<0||n==PATH_MAX)return 1;
 path[n]=0;
 execl("/usr/bin/python3","python3","-I",path,(char*)0);
 perror("CodeStep requires /usr/bin/python3");return 1;
}

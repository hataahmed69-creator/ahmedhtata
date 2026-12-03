#include <iostream>
using namespace std;
const int SIZE=5;
int queue[SIZE];
int front = 0;
int rear = -1;
void enqueue(int value){
    if(rear==SIZE-1){
cout<<"queue overview"<<endl;
    }
    else{
        rear++;
        queue[rear] = value;

    }
}
void dequeue() {
    if (front > rear) {
        cout << "Queue is Empty\n";
    }
    else {
        cout << "Deleting: " << queue[front] << endl;
        front++;
    }
}
void display() {
    if (front > rear) {
        cout << "Queue is Empty" << endl;
    }
    else {
        for (int i = front; i <= rear; i++) {
            cout << queue[i] << endl;
        }
    }
}
int main(){
    enqueue(10);
    enqueue(20);
    enqueue(30);
    enqueue(40);
    dequeue();
    dequeue();
     dequeue();
   display();

}
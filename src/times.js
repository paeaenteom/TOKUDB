/* 한 줄로 이은 시간표(초). 0 = 단자가 카드를 놓는 순간 */
export const TK={LID:.2,LIFT:.55,HOLD:1.15,SPIN:1.35,TURN:3,OVER:3.5,IN:4.5,READ:5,SHOW:8.9};
export const SEATS=16,EACH=.3,CUT=.95,ROW=.15,ROW0=1.35; // 석판 자리 수, 석판 사이 간격, 하나 새기는 시간, 해독 줄 사이 간격, 첫 줄
/* 책상의 캐릭터 석판을 집어 리더의 옆 칸에 꽂기(초). 0 = 석판을 누른 순간. 폼·무기는 카드 수에 따라 해독이 길어져 kitShow(장수)부터 새긴다 */
export const PK={LIFT:.05,HOLD:.4,SPIN:.55,TURN:1.7,OVER:1.75,IN:2.6,READ:3.1};
export const kitShow=n=>PK.READ+ROW0+n*ROW+1.1;

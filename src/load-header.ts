// АНТИПАТЕРН (дослід 11 ЛР19): шапку завантажує й вставляє браузер, а не збирач. Гілка не зливається.
// Await на верхньому рівні: решта модулів сторінки чекає, доки шапка з'явиться
import { requireElement } from './dom.js';

const response = await fetch('site-header.html');
requireElement('#header', HTMLDivElement).innerHTML = await response.text();

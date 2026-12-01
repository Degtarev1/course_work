import { useMemo, useState } from "react";

type Section = "order" | "stock" | "staff" | "clients";
type Category = "coffee" | "tea" | "dessert";
type Modal = "payment" | "receipt" | "guest" | "delivery" | "shift" | "bonus" | null;

type Product = {
  name: string;
  price: number;
  category: Category;
  warning?: string;
};

type CartItem = Product & {
  id: number;
  details: string;
  finalPrice: number;
};

const categories: { id: Category; label: string; tone: string }[] = [
  { id: "coffee", label: "Кофе", tone: "bg-[#8d6e63]" },
  { id: "tea", label: "Чай", tone: "bg-[#7ca342]" },
  { id: "dessert", label: "Десерты", tone: "bg-[#d9849b]" },
];

const products: Product[] = [
  { name: "Эспрессо", price: 3.5, category: "coffee" },
  { name: "Американо", price: 4.5, category: "coffee" },
  { name: "Капучино", price: 6.5, category: "coffee" },
  { name: "Латте", price: 7, category: "coffee" },
  { name: "Флэт уайт", price: 7.5, category: "coffee" },
  { name: "Какао", price: 6, category: "coffee" },
  { name: "Раф", price: 8, category: "coffee", warning: "Мало молока" },
  { name: "Мокко", price: 7.5, category: "coffee" },
  { name: "Горячий шоколад", price: 6.5, category: "coffee" },
  { name: "Айс-кофе", price: 7, category: "coffee" },
  { name: "Глясе", price: 8, category: "coffee" },
  { name: "Эспрессо-тоник", price: 7.5, category: "coffee" },
  { name: "Чёрный чай", price: 3.5, category: "tea" },
  { name: "Зелёный чай", price: 3.5, category: "tea" },
  { name: "Масала чай", price: 6, category: "tea" },
  { name: "Матча-латте", price: 8.5, category: "tea" },
  { name: "Облепиховый чай", price: 6.5, category: "tea" },
  { name: "Имбирный чай", price: 5.5, category: "tea" },
  { name: "Круассан", price: 4.2, category: "dessert" },
  { name: "Чизкейк", price: 7.5, category: "dessert" },
  { name: "Брауни", price: 5.5, category: "dessert" },
  { name: "Маффин", price: 4.8, category: "dessert" },
  { name: "Эклер", price: 5.2, category: "dessert" },
  { name: "Тирамису", price: 8, category: "dessert" },
  { name: "Медовик", price: 6.5, category: "dessert" },
];

const stockInitial = [
  { name: "Кофе в зёрнах", left: 4.2, min: 5, reorder: 7, recommended: 12, unit: "кг", step: 1 },
  { name: "Молоко", left: 38, min: 30, reorder: 49.3, recommended: 72, unit: "л", step: 6 },
  { name: "Миндальное молоко", left: 6, min: 8, reorder: 12, recommended: 24, unit: "л", step: 6 },
  { name: "Сироп карамельный", left: 1.8, min: 1, reorder: 1.5, recommended: 0, unit: "л", step: 1 },
  { name: "Стаканы 0,3 л", left: 520, min: 300, reorder: 450, recommended: 0, unit: "шт.", step: 50 },
  { name: "Крышки", left: 480, min: 300, reorder: 450, recommended: 0, unit: "шт.", step: 50 },
  { name: "Круассан (заготовка)", left: 24, min: 10, reorder: 16, recommended: 0, unit: "шт.", step: 10 },
];

const staff = ["Анна К.", "Михаил Ч.", "Елена Д.", "Иван В.", "Алексей М."];
const days = ["Пн 16.11", "Вт 17.11", "Ср 18.11", "Чт 19.11", "Пт 20.11", "Сб 21.11", "Вс 22.11"];
const shiftPresets = [
  { label: "07:00–15:00", short: "Утро", color: "bg-[#ffe0b2]" },
  { label: "11:00–19:00", short: "День", color: "bg-[#c8e6c9]" },
  { label: "15:00–22:00", short: "Вечер", color: "bg-[#bbdefb]" },
  { label: "Выходной", short: "Выходной", color: "bg-[#f3eee9]" },
];
const initialSchedule = staff.map((_, row) =>
  days.map((__, col) => shiftPresets[(row + col + (col > 3 ? 1 : 0)) % 4]),
);

function money(value: number) {
  return value.toFixed(2).replace(".", ",");
}

function Icon({ name, size = 18 }: { name: "chevron" | "x" | "check" | "minus" | "plus"; size?: number }) {
  const paths = {
    chevron: <path d="m7 10 5 5 5-5" />,
    x: <><path d="m7 7 10 10" /><path d="M17 7 7 17" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    minus: <path d="M5 12h14" />,
    plus: <><path d="M5 12h14" /><path d="M12 5v14" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{paths[name]}</svg>;
}

export default function App() {
  const [section, setSection] = useState<Section>("order");
  const [category, setCategory] = useState<Category>("coffee");
  const [selected, setSelected] = useState<Product>(products[2]);
  const [volume, setVolume] = useState("0,3 л");
  const [milk, setMilk] = useState("Обычное");
  const [syrup, setSyrup] = useState("Без сиропа");
  const [extras, setExtras] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [modal, setModal] = useState<Modal>(null);
  const [guest, setGuest] = useState("+375 29 123-45-67");
  const [stock, setStock] = useState(stockInitial);
  const [requestOpen, setRequestOpen] = useState(false);
  const [request, setRequest] = useState(stockInitial.map(() => 0));
  const [pending, setPending] = useState<number[] | null>(null);
  const [notice, setNotice] = useState("");
  const [schedule, setSchedule] = useState(initialSchedule);
  const [editingShift, setEditingShift] = useState<{ row: number; col: number } | null>(null);
  const [bonus, setBonus] = useState(4);
  const [clientName, setClientName] = useState("Алексей П.");

  const filtered = products.filter((item) => item.category === category);
  const extrasCost = extras.reduce((sum, extra) => sum + (extra === "Доп. эспрессо" ? 1.5 : extra === "Сливки" ? 1 : 0), 0);
  const optionCost = (milk === "Обычное" ? 0 : 1) + (syrup === "Без сиропа" ? 0 : 0.8) + extrasCost;
  const currentPrice = selected.price + optionCost;
  const subtotal = cart.reduce((sum, item) => sum + item.finalPrice, 0);
  const discount = subtotal * 0.1;
  const total = subtotal - discount;
  const lowStock = stock.filter((item) => item.left < item.reorder).length;

  function resetOptions() {
    setVolume("0,3 л");
    setMilk("Обычное");
    setSyrup("Без сиропа");
    setExtras([]);
  }

  function addToCart() {
    const details = selected.category === "dessert"
      ? "В зале"
      : [volume, milk !== "Обычное" ? milk.toLowerCase() : "", syrup !== "Без сиропа" ? syrup.toLowerCase() : "", ...extras.map((x) => x.toLowerCase())].filter(Boolean).join(" · ");
    setCart((items) => [...items, { ...selected, id: Date.now(), details, finalPrice: currentPrice }]);
  }

  function chooseCategory(id: Category) {
    setCategory(id);
    setSelected(products.find((item) => item.category === id)!);
    resetOptions();
  }

  function sendRequest() {
    if (!request.some(Boolean)) return;
    setPending(request);
    setRequest(stock.map(() => 0));
    setRequestOpen(false);
    setNotice("Заявка № 17 отправлена поставщику");
  }

  function receiveDelivery() {
    if (!pending) return;
    setStock((items) => items.map((item, i) => ({ ...item, left: item.left + pending[i] })));
    setPending(null);
    setModal(null);
    setNotice("Поставка принята, остатки обновлены");
  }

  const nav: { id: Section; label: string }[] = [
    { id: "order", label: "Заказ" },
    { id: "stock", label: "Склад" },
    { id: "staff", label: "Персонал" },
    { id: "clients", label: "Клиенты" },
  ];

  return (
    <div className="min-h-screen bg-[#f6f1eb] text-[#292321]">
      <header className="h-16 bg-[#4e342e] px-6 text-white flex items-center gap-16 shadow-sm">
        <button className="text-[22px] font-bold tracking-tight" onClick={() => setSection("order")}>CoffeeFlow</button>
        <nav className="flex gap-2 h-full items-center">
          {nav.map((item) => (
            <button key={item.id} onClick={() => setSection(item.id)} className={`h-10 px-6 rounded-full text-sm transition ${section === item.id ? "bg-[#6d4c41] font-bold" : "font-medium hover:bg-white/10"}`}>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto text-sm font-medium">Анна К. · смена 07:00–15:00</div>
      </header>

      {section === "order" && (
        <div className="h-[calc(100vh-64px)] min-h-[720px] flex flex-col">
          <div className="h-12 shrink-0 bg-[#fff8e1] px-6 flex items-center text-sm font-medium text-[#5d4037]">
            Гость: {guest} · Серебряный · Бонусы: {money(bonus)} BYN · Штампы: 4 из 6
            <button onClick={() => setModal("guest")} className="ml-auto h-8 px-5 bg-white border border-[#bcaaa4] rounded-lg font-semibold">Сменить гостя</button>
          </div>
          <div className="flex min-h-0 flex-1">
            <aside className="w-[340px] shrink-0 bg-white border-r border-[#e0d6cf] p-6 flex flex-col">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Чек № 128</h2>
                <button className="text-sm font-semibold text-[#c62828]" onClick={() => setCart([])}>Очистить</button>
              </div>
              <div className="mt-4 flex-1 overflow-auto">
                {cart.length === 0 ? (
                  <p className="mt-4 text-sm leading-5 text-[#9e9e9e]">Чек пуст. Выберите позицию справа и нажмите «Добавить в чек».</p>
                ) : cart.map((item) => (
                  <div key={item.id} className="group py-3 border-b border-[#eee8e4] grid grid-cols-[1fr_auto] gap-x-2">
                    <div className="font-bold text-[15px]">{item.name}</div>
                    <div className="font-bold">{money(item.finalPrice)}</div>
                    <div className="text-[11px] text-[#757575] mt-1">{item.details}</div>
                    <button onClick={() => setCart((x) => x.filter((v) => v.id !== item.id))} className="text-[#c62828] row-span-1" aria-label="Удалить"><Icon name="x" size={18} /></button>
                  </div>
                ))}
              </div>
              <div className="border-t border-[#e0d6cf] pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#616161]"><span>Сумма</span><b className="text-[#292321]">{money(subtotal)}</b></div>
                <div className="flex justify-between text-[#616161]"><span>Скидка 10 %</span><b className="text-[#292321]">−{money(discount)}</b></div>
                <div className="flex justify-between text-[#616161]"><span>Бонусы</span><b className="text-[#292321]">0,00</b></div>
                <div className="flex items-end justify-between pt-3"><b>Итого</b><strong className="text-[30px] leading-none text-[#2e7d32]">{money(total)}</strong></div>
                <button onClick={() => cart.length && setModal("payment")} className="w-full h-16 mt-5 rounded-xl bg-[#2e7d32] text-white text-lg font-bold hover:bg-[#256b29] disabled:opacity-50" disabled={!cart.length}>
                  Оплатить {money(total)} BYN
                </button>
              </div>
            </aside>

            <main className="flex-1 min-w-[540px] p-6 overflow-auto">
              <div className="flex gap-3 mb-6">
                {categories.map((item) => (
                  <button key={item.id} onClick={() => chooseCategory(item.id)} className={`${item.tone} ${category === item.id ? "ring-[3px] ring-[#3e2723]" : ""} h-10 min-w-28 px-5 rounded-full text-white text-sm font-bold`}>
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3.5">
                {filtered.map((item) => (
                  <button key={item.name} onClick={() => { setSelected(item); resetOptions(); }} className={`${categories.find((x) => x.id === category)!.tone} ${selected.name === item.name ? "ring-4 ring-[#ffb300]" : ""} relative h-24 rounded-xl p-3 text-left text-white transition hover:-translate-y-0.5 hover:shadow-md`}>
                    <span className="block font-bold text-[15px]">{item.name}</span>
                    {item.warning && <span className="absolute left-3 top-10 bg-[#f9a825] text-[#3e2723] text-[11px] font-bold px-3 py-0.5 rounded-full">{item.warning}</span>}
                    <span className="absolute bottom-3 left-3 text-sm font-semibold">{money(item.price)} BYN</span>
                  </button>
                ))}
              </div>
            </main>

            <aside className="w-[380px] shrink-0 bg-white border-l border-[#e0d6cf] p-6 flex flex-col overflow-auto">
              <h2 className="text-lg font-bold mb-6">{selected.name} — параметры</h2>
              {category !== "dessert" ? (
                <>
                  <OptionGroup title="Объём" values={["0,2 л", "0,3 л", "0,4 л"]} value={volume} onChange={setVolume} />
                  <OptionGroup title={category === "tea" ? "Добавка" : "Вид молока"} values={category === "tea" ? ["Без добавок", "Лимон", "Мёд"] : ["Обычное", "Миндальное +1,00", "Овсяное +1,00"]} value={category === "tea" ? "Без добавок" : milk} onChange={(v) => category !== "tea" && setMilk(v.replace(" +1,00", ""))} />
                  <OptionGroup title={category === "tea" ? "Сахар" : "Сироп"} values={category === "tea" ? ["Без сахара", "1 ложка", "2 ложки"] : ["Без сиропа", "Карамель +0,80", "Ваниль +0,80"]} value={category === "tea" ? "Без сахара" : syrup} onChange={(v) => category !== "tea" && setSyrup(v.replace(" +0,80", ""))} />
                  {category === "coffee" && <MultiOptions title="Добавки" values={["Доп. эспрессо", "Сливки"]} selected={extras} onChange={setExtras} />}
                </>
              ) : (
                <>
                  <OptionGroup title="Подогрев" values={["Без подогрева", "Подогреть"]} value="Без подогрева" onChange={() => {}} />
                  <OptionGroup title="Упаковка" values={["В зале", "С собой"]} value="В зале" onChange={() => {}} />
                  <MultiOptions title="Добавки" values={["Шарик мороженого", "Соус"]} selected={[]} onChange={() => {}} />
                </>
              )}
              <div className="mt-auto pt-6 text-sm font-bold text-[#2e7d32]">Цена позиции: {money(currentPrice)} BYN</div>
              <button onClick={addToCart} className="h-16 mt-5 rounded-xl bg-[#4e342e] text-white font-bold hover:bg-[#3e2924]">Добавить в чек</button>
            </aside>
          </div>
        </div>
      )}

      {section === "stock" && (
        <Page>
          {!requestOpen ? (
            <>
              <div className="flex items-center gap-5">
                <Title>Остатки и заявки</Title>
                {notice && <Notice>{notice}</Notice>}
                <button onClick={() => setRequestOpen(true)} className="primary ml-auto">Составить заявку</button>
              </div>
              <div className={`pill mt-5 ${lowStock ? "pill-red" : "pill-green"}`}>Ниже точки перезаказа: {lowStock}</div>
              <StockTable stock={stock} />
              <p className="mt-4 text-xs text-[#757575]">Рекомендуемый объём: Q = d·(L + T) + SS − Qтек, округлено до кратности упаковки поставщика.</p>
              <div className="flex gap-3 mt-7">
                <button onClick={() => setModal("delivery")} className="secondary">Принять поставку</button>
                <button onClick={() => setNotice("Инвентаризация начата: 7 позиций к пересчёту")} className="secondary">Инвентаризация</button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-end gap-5"><Title>Составление заявки</Title><span className="text-[#757575] mb-0.5">Заявка № 17 · черновик</span></div>
              <p className="mt-3 text-sm text-[#757575]">Задайте количество по каждой позиции. Шаг соответствует упаковке поставщика.</p>
              <div className="table-wrap mt-5">
                <table><thead><tr><th>Ингредиент</th><th className="num">Остаток</th><th className="num">Рекомендуется</th><th className="num">Упаковка</th><th className="center">Количество в заявке</th><th>Ед.</th></tr></thead>
                  <tbody>{stock.map((item, i) => <tr key={item.name}><td className="font-medium">{item.name}</td><td className="num">{item.left}</td><td className="num text-[#2e7d32] font-bold">{item.recommended}</td><td className="num">{item.step}</td><td><div className="flex justify-center items-center gap-2"><StepButton icon="minus" onClick={() => setRequest((v) => v.map((x, n) => n === i ? Math.max(0, x - item.step) : x))} /><b className="w-20 text-center">{request[i]}</b><StepButton dark icon="plus" onClick={() => setRequest((v) => v.map((x, n) => n === i ? x + item.step : x))} /></div></td><td>{item.unit}</td></tr>)}</tbody>
                </table>
              </div>
              <div className="mt-5 font-bold">Позиций в заявке: {request.filter(Boolean).length}</div>
              <div className="flex gap-3 mt-8">
                <button className="secondary" onClick={() => setRequest(stock.map((x) => x.left < x.reorder ? x.recommended : 0))}>Заполнить рекомендуемым</button>
                <button className="secondary text-[#c62828]!" onClick={() => setRequest(stock.map(() => 0))}>Очистить</button>
                <button className="secondary ml-auto" onClick={() => setRequestOpen(false)}>К остаткам</button>
                <button className="primary disabled:opacity-50" disabled={!request.some(Boolean)} onClick={sendRequest}>Отправить заявку</button>
              </div>
            </>
          )}
        </Page>
      )}

      {section === "staff" && (
        <Page>
          <div className="flex items-center"><Title>График и показатели</Title><div className="ml-auto flex items-center gap-3"><button className="secondary small">Сегодня</button><button className="circle-btn">‹</button><div className="secondary small min-w-48 text-center">Неделя 16–22 ноября</div><button className="circle-btn">›</button></div></div>
          {notice && <Notice className="mt-4">{notice}</Notice>}
          <div className="table-wrap mt-5 schedule">
            <table><thead><tr><th>Сотрудник</th>{days.map((day) => <th key={day} className="center">{day}</th>)}</tr></thead>
              <tbody>{staff.map((person, row) => <tr key={person}><td className="font-medium whitespace-nowrap">{person}</td>{days.map((_, col) => { const shift = schedule[row][col]; return <td key={col}><button onClick={() => { setEditingShift({ row, col }); setModal("shift"); }} className={`w-full h-8 rounded-lg text-xs font-medium ${shift.color}`}>{shift.label}</button></td>; })}</tr>)}</tbody>
            </table>
          </div>
          <div className="flex gap-8 mt-4 text-xs text-[#616161]">{shiftPresets.map((x) => <div className="flex items-center gap-2" key={x.short}><span className={`w-4 h-4 rounded ${x.color}`} />{x.short} {x.short !== "Выходной" && x.label.replace(":00", "").replace(":00", "")}</div>)}</div>
          <h2 className="font-bold text-lg mt-8 mb-4">Показатели сотрудников за неделю</h2>
          <div className="table-wrap"><table><thead><tr><th>Сотрудник</th><th className="num">Средний чек, BYN</th><th className="num">Заказов в час</th><th className="num">Доля допродаж</th><th className="num">Отмены и возвраты</th><th className="center">K</th><th>Премия</th></tr></thead>
            <tbody>{[
              ["Анна К.", "11,44", "24", "33 %", "2,0 %", "1,01", "план выполнен"],
              ["Михаил Ч.", "10,20", "22", "25 %", "3,1 %", "0,87", "ниже плана"],
              ["Елена Д.", "12,10", "26", "36 %", "1,8 %", "1,12", "план выполнен"],
            ].map((x) => <tr key={x[0]}><td className="font-medium">{x[0]}</td>{x.slice(1, 5).map((v) => <td className="num" key={v}>{v}</td>)}<td className="center"><span className={`pill compact ${Number(x[5].replace(",", ".")) >= 1 ? "pill-green" : "pill-orange"}`}>{x[5]}</span></td><td className="text-[#616161]">Φ · {x[5]} — {x[6]}</td></tr>)}</tbody>
          </table></div>
        </Page>
      )}

      {section === "clients" && (
        <Page>
          <div className="grid grid-cols-[420px_1fr] gap-6">
            <section className="card p-6">
              <div className="flex items-center gap-5"><div className="avatar">АП</div><div><h1 className="text-xl font-bold">{clientName}</h1><p className="text-sm text-[#616161] mt-1">+375 29 123-45-67</p><span className="inline-block mt-2 px-3 py-1 rounded-full border border-[#90a4ae] bg-[#eceff1] text-xs font-bold text-[#455a64]">Серебряный</span></div></div>
              <Label>Бонусный баланс</Label><div className="text-4xl font-bold text-[#2e7d32] mt-1">{money(bonus)} BYN</div><p className="muted">Бонусы действуют до 31.01.2027</p>
              <Label>Штампы — «Шестой напиток в подарок»</Label><div className="flex gap-3 mt-4">{[1,2,3,4,5,6].map((n) => <div className={`stamp ${n <= 4 ? "filled" : ""}`} key={n}>{n}</div>)}</div><p className="mt-3 text-sm font-medium text-[#4e342e]">До подарка осталось 2 напитка</p>
              <Label>Уровень</Label><b>Серебряный → Золотой</b><div className="progress mt-4"><span /></div><p className="muted">187,50 из 250,00 BYN за 90 дней. До золотого осталось 62,50 BYN</p>
              <p className="mt-7 text-sm font-medium text-[#4e342e]">Ставка начисления: 5 %</p><p className="muted">Согласие на обработку данных: 03.09.2026</p>
            </section>
            <section className="card p-6 flex flex-col">
              <div className="flex items-center"><h2 className="text-xl font-bold">Последние покупки</h2>{notice && <Notice className="ml-auto">{notice}</Notice>}</div>
              <div className="table-wrap mt-5"><table><thead><tr><th>Дата</th><th>Чек</th><th className="num">Сумма, BYN</th><th className="num">Скидка, BYN</th><th className="num">Бонусы</th></tr></thead><tbody>
                {[
                  ["17.11.2026", "№ 127", "7,25", "1,25", "+0,36 / −4,00"],
                  ["15.11.2026", "№ 311", "6,50", "0,00", "+0,33"],
                  ["12.11.2026", "№ 288", "9,80", "0,00", "+0,49"],
                  ["09.11.2026", "№ 145", "13,00", "1,30", "+0,59"],
                  ["06.11.2026", "№ 214", "7,00", "0,00", "+0,35"],
                  ["03.11.2026", "№ 175", "8,50", "0,00", "+0,43"],
                ].map((x) => <tr key={x[1]}>{x.map((v, i) => <td key={v} className={`${i > 1 ? "num" : ""} ${i === 4 ? "text-[#2e7d32] font-medium" : ""}`}>{v}</td>)}</tr>)}
              </tbody></table></div>
              <div className="flex gap-3 mt-auto pt-6"><button className="primary" onClick={() => setModal("bonus")}>Списать бонусы</button><button className="secondary">История операций</button><button className="secondary" onClick={() => { setClientName("Алексей Петров"); setNotice("Данные клиента сохранены"); }}>Редактировать</button></div>
            </section>
          </div>
        </Page>
      )}

      {modal && <ModalShell onClose={() => setModal(null)}>
        {modal === "payment" && <><ModalTitle>Оплата чека</ModalTitle><div className="text-3xl font-bold text-[#2e7d32] mt-6">К оплате: {money(total)} BYN</div><p className="mt-3">Позиций в чеке: {cart.length}</p><p className="muted">Скидка 10 % уже учтена в сумме.</p><ModalActions cancel={() => setModal(null)} action={() => setModal("receipt")} label="Вывести чек" /></>}
        {modal === "receipt" && <Receipt cart={cart} subtotal={subtotal} discount={discount} total={total} close={() => setModal(null)} fresh={() => { setCart([]); setModal(null); }} />}
        {modal === "guest" && <><ModalTitle>Сменить гостя</ModalTitle><p className="mt-4 text-[#616161]">Выберите гостя из недавних или продолжите без карты.</p><div className="space-y-3 mt-6">{["+375 29 765-43-21 · Золотой · 12,40 BYN", "+375 33 555-12-34 · Базовый · 0,80 BYN", "Без карты — продолжить как гость"].map((x) => <button key={x} className="secondary w-full" onClick={() => { setGuest(x.split(" · ")[0]); setModal(null); }}>{x}</button>)}</div></>}
        {modal === "delivery" && <><ModalTitle>Принять поставку?</ModalTitle><p className="mt-4 text-[#616161]">{pending ? "Остатки будут обновлены по отправленной заявке." : "Нет отправленных заявок для приёмки."}</p>{pending && <ul className="mt-4 text-sm space-y-1">{pending.map((x, i) => x ? <li key={i}>• {stock[i].name} — {x} {stock[i].unit}</li> : null)}</ul>}<ModalActions cancel={() => setModal(null)} action={receiveDelivery} label="Принять" disabled={!pending} /></>}
        {modal === "shift" && editingShift && <ShiftEditor current={schedule[editingShift.row][editingShift.col]} person={staff[editingShift.row]} day={days[editingShift.col]} close={() => setModal(null)} save={(shift) => { setSchedule((old) => old.map((r, ri) => r.map((v, ci) => ri === editingShift.row && ci === editingShift.col ? shift : v))); setNotice(`Смена сохранена: ${staff[editingShift.row]}`); setModal(null); }} />}
        {modal === "bonus" && <><ModalTitle>Списать бонусы?</ModalTitle><p className="mt-4 text-[#616161]">Будет списано {money(bonus)} BYN — весь доступный баланс. Сумма применится к текущему чеку как скидка.</p><ModalActions cancel={() => setModal(null)} action={() => { setBonus(0); setNotice("Списано 4,00 BYN бонусов"); setModal(null); }} label="Списать" /></>}
      </ModalShell>}
    </div>
  );
}

function OptionGroup({ title, values, value, onChange }: { title: string; values: string[]; value: string; onChange: (v: string) => void }) {
  return <div className="mb-6"><div className="option-label">{title}</div><div className="grid grid-cols-3 gap-2 mt-2">{values.map((x) => { const normalized = x.replace(" +1,00", "").replace(" +0,80", ""); return <button key={x} onClick={() => onChange(x)} className={`option ${value === x || value === normalized ? "active" : ""}`}>{x}</button>; })}</div></div>;
}

function MultiOptions({ title, values, selected, onChange }: { title: string; values: string[]; selected: string[]; onChange: (v: string[]) => void }) {
  return <div className="mb-6"><div className="option-label">{title}</div><div className="grid grid-cols-2 gap-2 mt-2">{values.map((x) => <button key={x} onClick={() => onChange(selected.includes(x) ? selected.filter((v) => v !== x) : [...selected, x])} className={`option ${selected.includes(x) ? "active" : ""}`}>{x}</button>)}</div></div>;
}

function Page({ children }: { children: React.ReactNode }) { return <main className="p-6 max-w-[1440px] mx-auto">{children}</main>; }
function Title({ children }: { children: React.ReactNode }) { return <h1 className="text-2xl font-bold">{children}</h1>; }
function Label({ children }: { children: React.ReactNode }) { return <div className="mt-10 mb-1 uppercase text-xs font-bold tracking-wide text-[#757575]">{children}</div>; }
function Notice({ children, className = "" }: { children: React.ReactNode; className?: string }) { return <div className={`inline-flex h-9 items-center px-5 rounded-full border border-[#81c784] bg-[#e8f5e9] text-[#2e7d32] text-sm font-bold ${className}`}>{children}</div>; }

function StockTable({ stock }: { stock: typeof stockInitial }) {
  return <div className="table-wrap mt-5"><table><thead><tr><th>Ингредиент</th><th className="num">Остаток</th><th className="num">Минимум</th><th className="num">Точка перезаказа</th><th className="num">Рекомендуется заказать</th><th>Ед.</th></tr></thead><tbody>{stock.map((item) => { const low = item.left < item.reorder; return <tr className={low ? "alert-row" : ""} key={item.name}><td className="font-medium">{item.name}</td><td className={`num font-bold ${low ? "text-[#c62828]" : ""}`}>{item.left}</td><td className="num text-[#616161]">{item.min}</td><td className="num text-[#616161]">{item.reorder}</td><td className={`num font-bold ${low ? "text-[#2e7d32]" : "text-[#9e9e9e]"}`}>{low ? item.recommended : 0}</td><td className="text-[#616161]">{item.unit}</td></tr>; })}</tbody></table></div>;
}

function StepButton({ icon, dark, onClick }: { icon: "minus" | "plus"; dark?: boolean; onClick: () => void }) { return <button onClick={onClick} className={`h-9 w-11 rounded-lg grid place-items-center ${dark ? "bg-[#4e342e] text-white" : "bg-[#efebe9] text-[#4e342e]"}`}><Icon name={icon} /></button>; }

function ModalShell({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 bg-black/45 grid place-items-center p-6" onMouseDown={onClose}><div className="w-full max-w-[520px] max-h-[90vh] overflow-auto rounded-2xl bg-white p-7 shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>{children}</div></div>;
}
function ModalTitle({ children }: { children: React.ReactNode }) { return <h2 className="text-xl font-bold text-[#3e2723]">{children}</h2>; }
function ModalActions({ cancel, action, label, disabled }: { cancel: () => void; action: () => void; label: string; disabled?: boolean }) { return <div className="grid grid-cols-2 gap-3 mt-8"><button className="secondary" onClick={cancel}>Отмена</button><button className="primary disabled:opacity-50" disabled={disabled} onClick={action}>{label}</button></div>; }

function Receipt({ cart, subtotal, discount, total, close, fresh }: { cart: CartItem[]; subtotal: number; discount: number; total: number; close: () => void; fresh: () => void }) {
  return <><div className="text-center"><div className="text-2xl font-bold text-[#3e2723]">CoffeeFlow</div><p className="muted mt-1">Кофейня · ул. Примерная, 1</p><h3 className="font-bold mt-4">Чек № 128</h3><p className="muted">17.11.2026 · кассир Анна К. · оплата картой</p></div><div className="border-y border-[#bcaaa4] my-5 py-3">{cart.map((x) => <div className="grid grid-cols-[1fr_auto] py-2" key={x.id}><b className="text-sm">{x.name}</b><b className="text-sm">{money(x.finalPrice)}</b><span className="text-xs text-[#757575]">{x.details}</span></div>)}</div><div className="space-y-2 text-sm"><div className="flex justify-between"><span>Сумма</span><b>{money(subtotal)}</b></div><div className="flex justify-between"><span>Скидка 10 %</span><b>−{money(discount)}</b></div><div className="flex justify-between items-end pt-3"><b>ИТОГО, BYN</b><b className="text-3xl text-[#2e7d32]">{money(total)}</b></div></div><div className="grid grid-cols-2 gap-3 mt-8"><button className="secondary" onClick={close}>Закрыть</button><button className="primary" onClick={fresh}>Новый чек</button></div></>;
}

function ShiftEditor({ current, person, day, close, save }: { current: typeof shiftPresets[number]; person: string; day: string; close: () => void; save: (x: typeof shiftPresets[number]) => void }) {
  const [choice, setChoice] = useState(current);
  return <><ModalTitle>Смена сотрудника</ModalTitle><h3 className="text-lg font-bold mt-5">{person}</h3><p className="text-sm text-[#5d4037] mt-1">{day} · неделя 16–22 ноября</p><div className={`mt-5 h-14 rounded-xl grid place-items-center text-xl font-bold ${choice.color}`}>{choice.label}</div><div className="option-label mt-6">Быстрый выбор смены</div><div className="grid grid-cols-4 gap-2 mt-2">{shiftPresets.map((x) => <button onClick={() => setChoice(x)} className={`option ${choice.label === x.label ? "active" : ""}`} key={x.label}>{x.short}<span className="block text-[10px] mt-1">{x.label}</span></button>)}</div><div className="grid grid-cols-2 gap-3 mt-8"><button className="secondary" onClick={close}>Отмена</button><button className="primary" onClick={() => save(choice)}>Сохранить</button></div></>;
}

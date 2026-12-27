const COMMANDS = [
  { name: "/낚시", desc: "낚싯대 강화 단계·미끼 버프에 맞춰 물고기를 포획하고 크기 기록을 남깁니다." },
  { name: "/인벤토리", desc: "보유 물고기(페이지 버튼), 골드, 칭호, 잠금 등급을 확인합니다." },
  { name: "/판매 물고기", desc: "자동완성으로 물고기를 골라 원하는 수량만큼 판매합니다." },
  { name: "/판매 등급", desc: "잠금되지 않은 특정 등급 물고기를 한 번에 판매합니다." },
  { name: "/판매 전체", desc: "잠금 등급을 제외한 보유 물고기를 전부 판매합니다." },
  { name: "/잠금", desc: "특정 등급의 판매 잠금을 켜거나 끕니다." },
  { name: "/상점", desc: "황금미끼, 속도미끼, 쌍둥이미끼를 구매해 버프를 적용합니다." },
  { name: "/출석", desc: "24시간마다 연속 출석 보너스가 붙는 골드를 받습니다." },
  { name: "/퀘스트", desc: "일일 포획·고등급·강화 미션 진행도 확인 및 보상 수령." },
  { name: "/도감", desc: "등급별 수집률(%)을 보거나 등급 옵션으로 개별 목록을 확인합니다." },
  { name: "/확률", desc: "현재 강화 단계와 황금미끼 적용 기준 실제 등급 확률을 출력합니다." },
  { name: "/랭킹", desc: "골드 또는 누적 포획 기준 TOP 10 순위를 확인합니다." },
  { name: "/낚싯대 정보", desc: "현재 강화 단계, 포획 수량, 판매가 보너스, 안전선을 확인합니다." },
  { name: "/낚싯대 강화", desc: "성공/하강 판정으로 최대 25강까지 도전합니다. (파괴 없음)" }
];

const GRADES = [
  { grade: "일반", count: 99, chance: "60.0%", price: "80 ~ 200G", size: "8 ~ 45cm" },
  { grade: "고급", count: 59, chance: "22.0%", price: "250 ~ 500G", size: "20 ~ 80cm" },
  { grade: "희귀", count: 40, chance: "11.0%", price: "650 ~ 1,200G", size: "45 ~ 140cm" },
  { grade: "영웅", count: 20, chance: "4.8%", price: "1,500 ~ 3,000G", size: "80 ~ 240cm" },
  { grade: "전설", count: 10, chance: "1.7%", price: "9,000 ~ 15,000G", size: "150 ~ 420cm" },
  { grade: "고대", count: 4, chance: "0.4%", price: "35,000 ~ 60,000G", size: "260 ~ 750cm" },
  { grade: "환상", count: 2, chance: "0.1%", price: "150,000 ~ 250,000G", size: "400 ~ 999cm" }
];

const ROD_TIERS = [
  { range: "0 → 5강", success: "90% → 70%", drop: "0% (안전선 +0강)", cost: "250 ~ 1,000G", bonus: "판매가 +5%/강, 5강부터 2마리" },
  { range: "5 → 10강", success: "65% → 45%", drop: "20% (안전선 +5강)", cost: "1,500 ~ 5,000G", bonus: "판매가 +7%/강, 고급+ 보정" },
  { range: "10 → 15강", success: "40% → 25%", drop: "30% (안전선 +10강)", cost: "7,500 ~ 25,000G", bonus: "판매가 +10%/강, 11강부터 3마리" },
  { range: "15 → 20강", success: "20% → 12%", drop: "40% (안전선 +15강)", cost: "40,000 ~ 125,000G", bonus: "판매가 +15%/강, 영웅·전설 보정" },
  { range: "20 → 25강", success: "10% → 3%", drop: "50% (안전선 +20강)", cost: "200,000 ~ 750,000G", bonus: "판매가 +25%/강, 21강 5마리 / 25강 10마리" }
];

const BAITS = [
  { name: "황금미끼", price: 2500, uses: 30, desc: "전설·고대·환상 가중치 보정" },
  { name: "속도미끼", price: 1500, uses: 30, desc: "낚시 쿨타임 5초 단축" },
  { name: "쌍둥이미끼", price: 4500, uses: 30, desc: "포획 수량 2배" }
];

const commandGrid = document.getElementById("commandGrid");
const cmdSearch = document.getElementById("cmdSearch");
const gradeFilters = document.getElementById("gradeFilters");
const gradeTableBody = document.getElementById("gradeTableBody");
const rodTableBody = document.getElementById("rodTableBody");
const baitList = document.getElementById("baitList");
const totalFishCount = document.getElementById("totalFishCount");

let selectedGrade = "전체";

function renderCommands(query = "") {
  const q = query.trim().toLowerCase();
  const filtered = COMMANDS.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)
  );

  commandGrid.innerHTML = filtered.length
    ? filtered.map((c) => `
        <article class="card">
          <div class="cmd-name">${c.name}</div>
          <p class="cmd-desc">${c.desc}</p>
        </article>
      `).join("")
    : `<p class="hint">검색 결과가 없습니다.</p>`;
}

function renderGradeFilters() {
  const labels = ["전체", ...GRADES.map((g) => g.grade)];
  gradeFilters.innerHTML = labels.map((label) => `
    <button class="chip ${label === selectedGrade ? "active" : ""}" data-grade="${label}">
      ${label}
    </button>
  `).join("");

  gradeFilters.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedGrade = btn.dataset.grade;
      renderGradeFilters();
      renderGrades();
    });
  });
}

function renderGrades() {
  const rows = selectedGrade === "전체"
    ? GRADES
    : GRADES.filter((g) => g.grade === selectedGrade);

  gradeTableBody.innerHTML = rows.map((g) => `
    <tr>
      <td><strong>${g.grade}</strong></td>
      <td>${g.count}종</td>
      <td>${g.chance}</td>
      <td>${g.price}</td>
      <td>${g.size}</td>
    </tr>
  `).join("");
}

function renderRodTable() {
  rodTableBody.innerHTML = ROD_TIERS.map((r) => `
    <tr>
      <td><strong>${r.range}</strong></td>
      <td>${r.success}</td>
      <td>${r.drop}</td>
      <td>${r.cost}</td>
      <td>${r.bonus}</td>
    </tr>
  `).join("");
}

function renderBaits() {
  baitList.replaceChildren(
    ...BAITS.map((b) => {
      const li = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = b.name;

      const uses = b.uses ?? 30;
      const priceText = typeof b.price === "number" ? `${b.price.toLocaleString()}G` : b.meta;

      li.append(strong, ` (${priceText} · ${uses}회 고정) — ${b.desc}`);
      return li;
    })
  );
}

const sumSpecies = GRADES.reduce((acc, g) => acc + g.count, 0);
totalFishCount.textContent = `총 ${sumSpecies}종 등록`;

cmdSearch.addEventListener("input", (e) => renderCommands(e.target.value));

renderCommands();
renderGradeFilters();
renderGrades();
renderRodTable();
renderBaits();
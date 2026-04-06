document.addEventListener('DOMContentLoaded', () => {
  const catchBtn = document.getElementById('catch-btn');
  const tierSelect = document.getElementById('pokemon-tier');
  const ballSelect = document.getElementById('dart-ball');
  const hpSelect = document.getElementById('dart-hp');
  const statusSelect = document.getElementById('dart-status');

  const probDisplay = document.getElementById('prob-display');
  const probText = document.getElementById('prob-text');
  const pokeball = document.getElementById('pokeball');
  const ultraDecor = document.querySelector('.ultra-decor');
  const captureEffect = document.getElementById('capture-effect');
  const resultMessage = document.getElementById('result-message');
  
  const pokemonImg = document.getElementById('pokemon-img');
  const hpBarFill = document.getElementById('hp-bar-fill');
  const hpText = document.getElementById('hp-text');
  const statusBadge = document.getElementById('status-badge');

  let isAnimating = false;

  const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // --- 이벤트 리스너: UI 실시간 연동 ---
  tierSelect.addEventListener('change', () => {
    pokemonImg.classList.remove('sucked-in', 'escape');
    const val = tierSelect.value;
    if (val === '200') pokemonImg.src = 'squirtle.png';
    else if (val === '150') pokemonImg.src = 'wartortle.png';
    else if (val === '100') pokemonImg.src = 'blastoise.png';
    else if (val === '50') pokemonImg.src = 'lugia.png';
  });

  ballSelect.addEventListener('change', () => {
    pokeball.classList.remove('pokeball-default', 'pokeball-super', 'pokeball-hyper', 'pokeball-master', 'pokeball-ultra');
    ultraDecor.classList.add('hidden');
    const val = ballSelect.value;
    if (val === 'master') pokeball.classList.add('pokeball-master');
    else if (val === '2.0') pokeball.classList.add('pokeball-hyper');
    else if (val === '1.5') pokeball.classList.add('pokeball-super');
    else if (val === '0.8') {
      pokeball.classList.add('pokeball-ultra');
      ultraDecor.classList.remove('hidden');
    }
    else pokeball.classList.add('pokeball-default');
  });

  hpSelect.addEventListener('change', () => {
    const val = hpSelect.value;
    hpBarFill.style.width = val + '%';
    hpText.textContent = val + '%';
    
    const num = parseInt(val, 10);
    if (num <= 25) {
      hpBarFill.style.backgroundColor = '#f87171'; // red
    } else if (num <= 50) {
      hpBarFill.style.backgroundColor = '#facc15'; // yellow
    } else {
      hpBarFill.style.backgroundColor = '#4ade80'; // green
    }
  });

  statusSelect.addEventListener('change', () => {
    const val = statusSelect.value;
    statusBadge.className = 'status-badge'; // 기본 클래스로 리셋
    if (val === '2.5') {
      statusBadge.classList.add('ice');
      statusBadge.textContent = '얼음';
    } else if (val === '2.0') {
      statusBadge.classList.add('sleep');
      statusBadge.textContent = '잠듦';
    } else if (val === '1.5') {
      statusBadge.classList.add('poison');
      statusBadge.textContent = '맹독';
    } else if (val === '1.2') {
      statusBadge.classList.add('confusion');
      statusBadge.textContent = '혼란';
    } else {
      statusBadge.className = 'status-badge hidden'; // 빈 상태면 숨김
    }
  });

  // 초기 상태 동기화
  tierSelect.dispatchEvent(new Event('change'));
  ballSelect.dispatchEvent(new Event('change'));
  hpSelect.dispatchEvent(new Event('change'));
  statusSelect.dispatchEvent(new Event('change'));

  // --- 포획(다트 판정) 버튼 이벤트 ---
  catchBtn.addEventListener('click', async () => {
    if (isAnimating) return;
    isAnimating = true;

    // 초기화
    catchBtn.disabled = true;
    pokemonImg.classList.remove('sucked-in', 'escape');
    probDisplay.classList.add('hidden');
    resultMessage.classList.add('hidden');
    resultMessage.className = 'result-message hidden';
    pokeball.classList.add('hidden');
    pokeball.classList.remove('anim-throw', 'anim-shake', 'anim-catch', 'anim-break', 'caught', 'glow');
    captureEffect.innerHTML = '';
    captureEffect.classList.add('hidden');

    // 입력값 파싱
    const tier = parseFloat(tierSelect.value);
    const ballRaw = ballSelect.value;
    const hpRaw = hpSelect.value;
    const status = parseFloat(statusSelect.value);

    // 확률 계산
    let prob = 0;
    let isMaster = false;

    if (ballRaw === 'master') {
      prob = 100;
      isMaster = true;
    } else {
      const ball = parseFloat(ballRaw);
      const hp = parseFloat(hpRaw);

      // (3 * 최대HP - 2 * 현재HP) => 최소HP를 100으로 가정
      // 300 - 2 * hp
      const hpFactor = 300 - 2 * hp;
      
      // 공식 계산 a
      const a = Math.floor( (hpFactor * (tier * ball) / 300) * status );
      
      // 백분율 환산
      prob = (a / 255) * 100;
      if (prob > 100) prob = 100;
    }

    probText.textContent = `${prob.toFixed(2)}%`;
    probDisplay.classList.remove('hidden');

    // 성공/실패 난수 판정
    const rand = Math.random() * 100;
    const isSuccess = rand <= prob;

    // 1. 던지기 애니메이션
    pokeball.classList.remove('hidden');
    pokeball.classList.add('anim-throw');

    // 던져서 포켓몬에 도달하는 타이밍 (약 0.25초)
    setTimeout(() => {
      pokemonImg.classList.add('sucked-in');
    }, 250);
    
    await wait(1000); // 던지는 동작 완료 대기

    // 2. 흔들기 3번 (마스터볼도 시각적 재미를 위해 흔들게 설정)
    for (let i = 0; i < 3; i++) {
      pokeball.classList.remove('anim-throw', 'anim-shake');
      
      // reflow 강제 실행
      void pokeball.offsetWidth; 

      pokeball.classList.add('anim-shake', 'glow');
      
      await wait(500); // 반짝임 유지
      pokeball.classList.remove('glow');
      await wait(500); // 1회 흔들림 총 1초 소요
    }

    // 3. 결과 판정 애니메이션
    pokeball.classList.remove('anim-shake');
    
    if (isSuccess) {
      pokeball.classList.add('anim-catch', 'caught');
      
      createStars();
      
      resultMessage.textContent = '🎉 포획 성공! 🎉';
      resultMessage.classList.remove('hidden');
      resultMessage.classList.add('success');
    } else {
      pokeball.classList.add('anim-break');
      
      // 포획 실패: 포켓몬 튀어나옴
      pokemonImg.classList.remove('sucked-in');
      void pokemonImg.offsetWidth; // reflow 강제
      pokemonImg.classList.add('escape');
      
      resultMessage.textContent = '앗! 포켓몬이 도망가버렸다...';
      resultMessage.classList.remove('hidden');
      resultMessage.classList.add('fail');
    }

    // 마무리 후 버튼 활성화
    await wait(1000);
    catchBtn.disabled = false;
    isAnimating = false;
  });

  function createStars() {
    captureEffect.classList.remove('hidden');
    for (let i = 0; i < 8; i++) {
      const star = document.createElement('div');
      star.classList.add('star');
      // 방사형 퍼짐 계산
      const angle = (i / 8) * Math.PI * 2;
      const dist = 60 + Math.random() * 20;
      const tx = Math.cos(angle) * dist + 'px';
      const ty = Math.sin(angle) * dist + 'px';
      
      star.style.setProperty('--tx', tx);
      star.style.setProperty('--ty', ty);
      
      captureEffect.appendChild(star);
    }
  }
});

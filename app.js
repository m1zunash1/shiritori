const wordsInputEl = document.getElementById('wordsInput');
const chainLengthEl = document.getElementById('chainLength');
const inputErrorEl = document.getElementById('inputError');
const summaryEl = document.getElementById('summary');
const resultsEl = document.getElementById('results');
const searchBtn = document.getElementById('searchBtn');

function normalizeWord(word) {
  return String(word || '').normalize('NFKC').trim().toLowerCase();
}

function splitChars(word) {
  return Array.from(word);
}

function firstChar(word) {
  return splitChars(word)[0] || '';
}

function lastChar(word) {
  const chars = splitChars(word);
  return chars[chars.length - 1] || '';
}

function parseInput(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const groups = [];
  lines.forEach((line) => {
    const options = Array.from(
      new Set(
        line
          .split(/[\/／]/)
          .map((token) => normalizeWord(token))
          .filter(Boolean),
      ),
    );
    if (options.length === 0) {
      return;
    }
    groups.push({ options });
  });
  return groups;
}

function validate(groups, chainLength) {
  if (groups.length === 0) {
    return '単語を1つ以上入力してください。';
  }
  if (chainLength !== null) {
    if (!Number.isInteger(chainLength) || chainLength < 1) {
      return 'チェイン長は1以上の整数で入力してください。';
    }
    if (chainLength > groups.length) {
      return 'チェイン長は入力行数以下にしてください。';
    }
  }
  return '';
}

function searchChains(groups, targetLength) {
  const solutions = [];
  const solutionSet = new Set();
  const used = new Array(groups.length).fill(false);

  function dfs(currentWords) {
    if (currentWords.length === targetLength) {
      const key = currentWords.join('→');
      if (!solutionSet.has(key)) {
        solutionSet.add(key);
        solutions.push([...currentWords]);
      }
      return;
    }

    const prev = currentWords.length > 0 ? currentWords[currentWords.length - 1] : null;
    const needed = prev ? lastChar(prev) : '';

    for (let i = 0; i < groups.length; i += 1) {
      if (used[i]) {
        continue;
      }

      const group = groups[i];
      for (const candidate of group.options) {
        if (!candidate) {
          continue;
        }
        if (needed && firstChar(candidate) !== needed) {
          continue;
        }

        used[i] = true;
        currentWords.push(candidate);
        dfs(currentWords);
        currentWords.pop();
        used[i] = false;
      }
    }
  }

  dfs([]);
  return solutions;
}

function renderResults(solutions, targetLength) {
  summaryEl.textContent = `解の数：${solutions.length}（チェイン長：${targetLength}）`;

  if (solutions.length === 0) {
    resultsEl.innerHTML = '<div class="result-item">ヒットなし</div>';
    return;
  }

  resultsEl.innerHTML = solutions
    .map((chain, idx) => `
      <div class="result-item">
        <div class="chain"><strong>${idx + 1}.</strong> ${chain.join('→')}</div>
      </div>
    `)
    .join('');
}

function runSearch() {
  inputErrorEl.textContent = '';
  resultsEl.innerHTML = '';

  const groups = parseInput(wordsInputEl.value);
  const chainLengthRaw = chainLengthEl.value.trim();
  const chainLength = chainLengthRaw === '' ? null : Number(chainLengthRaw);
  const error = validate(groups, chainLength);
  if (error) {
    inputErrorEl.textContent = error;
    summaryEl.textContent = '入力エラー';
    return;
  }

  const targetLength = chainLength === null ? groups.length : chainLength;
  const solutions = searchChains(groups, targetLength);
  renderResults(solutions, targetLength);
}

searchBtn.addEventListener('click', runSearch);

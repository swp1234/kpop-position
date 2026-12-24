// K-POP role quiz: scores only. The words live in js/locales/<lang>.json (quiz, roles, reading).
// Seven playful score labels: vocal, leader, rapper, dancer, visual, maknae, all-rounder.
// Every answer gives 3 points to one role and 1 to a neighboring one, so no role is ahead before the first answer.
const QUIZ_SCORES = [
    [[3, 0, 0, 0, 1, 0, 0], [0, 3, 0, 0, 0, 1, 0], [0, 0, 3, 0, 1, 0, 0], [0, 0, 0, 3, 0, 1, 0]],
    [[3, 1, 0, 0, 0, 0, 0], [0, 3, 0, 0, 0, 0, 1], [0, 0, 1, 0, 3, 0, 0], [0, 1, 0, 0, 0, 0, 3]],
    [[0, 0, 0, 0, 3, 1, 0], [1, 0, 3, 0, 0, 0, 0], [0, 0, 0, 0, 1, 3, 0], [0, 3, 0, 0, 0, 1, 0]],
    [[3, 0, 0, 0, 0, 1, 0], [0, 0, 0, 3, 1, 0, 0], [0, 0, 0, 1, 0, 0, 3], [0, 0, 0, 0, 3, 1, 0]],
    [[0, 3, 0, 0, 0, 0, 1], [0, 1, 3, 0, 0, 0, 0], [0, 1, 0, 0, 0, 3, 0], [0, 0, 0, 1, 0, 0, 3]],
    [[0, 0, 0, 1, 3, 0, 0], [0, 0, 0, 0, 1, 3, 0], [0, 0, 1, 3, 0, 0, 0], [3, 0, 0, 0, 1, 0, 0]],
    [[3, 0, 0, 0, 0, 1, 0], [0, 0, 3, 1, 0, 0, 0], [0, 0, 1, 3, 0, 0, 0], [1, 0, 0, 0, 0, 0, 3]],
    [[0, 3, 0, 0, 0, 1, 0], [0, 0, 1, 0, 3, 0, 0], [0, 0, 0, 0, 1, 3, 0], [0, 0, 3, 0, 1, 0, 0]],
    [[3, 1, 0, 0, 0, 0, 0], [0, 0, 0, 3, 0, 0, 1], [0, 3, 1, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 3]],
    [[0, 1, 0, 0, 0, 3, 0], [3, 0, 0, 0, 0, 1, 0], [0, 1, 3, 0, 0, 0, 0], [0, 0, 0, 3, 0, 0, 1]],
    [[0, 0, 0, 0, 3, 0, 1], [0, 0, 3, 1, 0, 0, 0], [0, 0, 0, 1, 0, 3, 0], [0, 0, 0, 0, 1, 0, 3]],
    [[0, 3, 0, 0, 0, 0, 1], [3, 0, 1, 0, 0, 0, 0], [0, 0, 0, 3, 1, 0, 0], [0, 0, 0, 0, 0, 1, 3]]
];
const ROLE_KEYS = ['vocal', 'leader', 'rapper', 'dancer', 'visual', 'maknae', 'allrounder'];
// The order the four choices are shown in. It is fixed, so the same taps always give the same result,
// and spread so that no role sits mostly at the top or the bottom.
const OPTION_ORDER = [[3, 0, 2, 1], [2, 1, 3, 0], [3, 2, 0, 1], [1, 2, 0, 3], [0, 3, 1, 2], [0, 1, 2, 3], [0, 2, 3, 1], [3, 1, 2, 0], [3, 0, 2, 1], [0, 2, 1, 3], [3, 1, 2, 0], [1, 0, 2, 3]];

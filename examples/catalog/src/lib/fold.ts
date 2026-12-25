// Where code folds. A sample of more lines than this is shown to this many and folded
// (CodeFold.tsx); one of this many or fewer fits the fold's height whole and shows whole, with no
// control. Keep in step with `--code-fold` in styles/global.css.
export const FOLD_LINES = 12;

/**
 * How much of a folded card's foot a close keeps in view below the sticky header, in px: the fade
 * (two lines and the code's bottom padding, 52px), the label's row (36px, 44px to a finger) and
 * about a line of clear code above them.
 */
export const FOLD_REVEAL = 120;

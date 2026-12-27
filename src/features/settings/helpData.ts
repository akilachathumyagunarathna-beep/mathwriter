// [what to type, what it does]  ("\n" = several rows)
export const CALC: Record<string, [string, string][]> = {
  'Basics': [
    ['1+2*3', 'Add, subtract, multiply, divide'],
    ['3^4', 'Power'],
    ['sqrt(144)', 'Square root'],
    ['cbrt(27)', 'Cube root'],
    ['abs(-5)', 'Absolute value'],
    ['round(3.567, 2)', 'Round (also floor, ceil)'],
    ['mod(10, 3)', 'Remainder'],
    ['sqrt(-4)', 'Complex numbers, i is the imaginary unit'],
  ],
  'Variables, functions, equations': [
    ['a = 5\na*3', 'Save a variable and use it'],
    ['f(t) = t^2\nf(4)', 'Make your own function'],
    ['2x = 12.5', 'Solve a linear equation with one unknown'],
    ['10y = 23.7\ny + 1', 'The solved value can be used below'],
  ],
  'Trigonometry and logs': [
    ['sin(30 deg)', 'sin, cos, tan, cot, sec, cosec'],
    ['asin(0.5)', 'Inverse: asin, acos, atan (unit follows Settings)'],
    ['sinh(1)', 'Hyperbolic: sinh, cosh, tanh'],
    ['degtorad(180)', 'Degrees to radians (radtodeg for the reverse)'],
    ['ln(e)', 'Natural log (log is the same)'],
    ['log10(1000)', 'Base 10 log (log2 for base 2)'],
    ['antilog(2)', '10 to the power'],
    ['exp(2)', 'e to the power'],
  ],
  'Sums and statistics': [
    ['sum(1:10)', 'Sum of 1 to 10'],
    ['sigma(i^2, i, 1, 10)', 'Sum of any expression'],
    ['max(10, 30, 27)', 'Largest (min for smallest)'],
    ['mean([1,2,3,4,5])', 'Average'],
    ['median([1,2,3])', 'Middle value'],
    ['mode([1,2,2,3])', 'Most common value'],
    ['std([1,2,3,4,5])', 'Standard deviation (population)'],
    ['var([1,2,3,4,5])', 'Variance (population)'],
    ['rng([1,5,9])', 'Largest minus smallest'],
    ['count([1,2,3])', 'How many values'],
  ],
  'Matrices': [
    ['A = [[1,2],[3,4]]\ndet(A)', 'Determinant'],
    ['inv([[1,2],[3,4]])', 'Inverse'],
    ['transpose([[1,2],[3,4]])', 'Transpose'],
    ['[[1,2],[3,4]] * [[5,6],[7,8]]', 'Matrix multiplication'],
    ['rank([[1,2],[3,4]])', 'Rank'],
    ['trace([[1,2],[3,4]])', 'Trace'],
    ['eigen([[1,2],[3,4]])', 'Eigenvalues'],
  ],
  'Calculus and algebra': [
    ['diff(3*x^2, x)', 'Derivative'],
    ['diff2(x^3, x)', 'Second derivative'],
    ['integrate(x^2, x)', 'Integral'],
    ['integrate(x^2, x, 0, 1)', 'Definite integral'],
    ['limit(1/x, x, inf)', 'Limit'],
    ['solve(x^2-4, x)', 'Solve expression = 0'],
    ['factor(x^2-4)', 'Factorise'],
    ['expand((x+1)^3)', 'Expand'],
  ],
  'Units and number bases': [
    ['1 km to m', 'Unit conversion'],
    ['1 hour to minute', 'Time'],
    ['10 m^2 to cm^2', 'Area'],
    ['bin(101010)', 'Binary to decimal'],
    ['dec(42)', 'Decimal to binary'],
    ['oct(17)', 'Octal to decimal (tooct for the reverse)'],
    ['hex(ff)', 'Hex to decimal (use quotes for mixed text: hex("1f"))'],
    ['tohex(255)', 'Decimal to hex'],
  ],
  'Constants': [
    ['pi', 'Pi (also Pi)'],
    ['e', 'Euler number'],
    ['phi', 'Golden ratio (also Gr)'],
    ['i^2', 'Imaginary unit'],
    ['inf', 'Infinity (also Infinity)'],
  ],
}

export const GUIDE: Record<string, string[]> = {
  'Calculator rows': ['Enter or + Add row makes a new row', '⌫ clears a row, ✕ deletes it, ⧉ copies the answer', 'Clear all removes every row', 'Rows are saved automatically in this browser'],
  'Graph': ['Type sin(x), 2x, y = x+1 or f(x) = x^2 in a row. x and y are kept for the graph', 'Click the coloured dot to hide or show a line', 'Mouse wheel zooms, drag to move', 'Set x and y limits and press Apply; Reset goes back', 'Full screen button; Esc leaves it'],
  'Variables and functions panel': ['Name a or bmi(w,h), value 20 or w/h^2, then Save', 'A row like f(x) = 2x is saved when you press Enter or click away', 'Export, Import and Delete all'],
  'Symbol Writer': ['Type / and a name, then Space: /alpha gives α', 'A list appears while you type: arrows to choose, Enter or Tab', 'Click a symbol in the side palette, or search by name', 'My shortcuts: save your own, e.g. /myname, with Export and Import'],
  'Home tab': ['New, Save .doc, Print / PDF', 'Font, size, text colour, highlight', 'Bold, italic, underline, strike, superscript, subscript', 'Headings, alignment, lists, undo, redo, clear formatting'],
  'Insert tab': ['Equation: LaTeX with templates and preview; click an equation to edit it', 'Image, table, shapes, chart, function graph', 'Click an object to move, rotate, resize or delete it', 'Paper header and page break for exam papers', 'Use Print / PDF for papers: Word does not show equations and shapes correctly'],
  'Command block': ['Insert > Command block, then type one calculation per line', '# starts a text line, for example # Question 1', 'plot sin(x); x/2 draws a graph', 'Untick Show answers to print a question paper', 'Ctrl+Enter or Done closes it; click the block to edit'],
  'Settings and data': ['Theme, angle unit, significant digits, graph grid', 'Full backup and Restore keep everything, including documents', 'New data file / Open data file (top bar, Chrome or Edge on a computer) auto-saves functions and shortcuts to a JSON file'],
}

// Insert > Equation: [LaTeX, what it is]
export const LATEX: Record<string, [string, string][]> = {
  'Powers, fractions, roots': [
    ['x^{2}', 'Power'],
    ['x_{1}', 'Subscript'],
    ['\\frac{a+b}{2}', 'Fraction'],
    ['\\sqrt{x}', 'Square root'],
    ['\\sqrt[3]{x}', 'Cube root'],
    ['\\left( \\frac{a}{b} \\right)', 'Brackets that grow'],
  ],
  'Calculus': [
    ['\\int_{0}^{1} x^2\\,dx', 'Definite integral'],
    ['\\iint_{D} f\\,dA', 'Double integral'],
    ['\\oint_{C} F \\cdot dr', 'Line integral'],
    ['\\sum_{i=1}^{n} i', 'Sum'],
    ['\\prod_{i=1}^{n} i', 'Product'],
    ['\\lim_{x \\to \\infty} \\frac{1}{x}', 'Limit'],
    ['\\frac{dy}{dx}', 'Derivative'],
    ['\\frac{\\partial f}{\\partial x}', 'Partial derivative'],
  ],
  'Greek letters': [
    ['\\alpha \\beta \\gamma \\delta \\theta', 'Small letters'],
    ['\\lambda \\mu \\pi \\sigma \\phi \\omega', 'Small letters'],
    ['\\Delta \\Sigma \\Phi \\Omega', 'Capitals start with a capital name'],
  ],
  'Relations and operators': [
    ['\\le \\ge \\ne \\approx \\equiv', 'Compare'],
    ['\\pm \\times \\div \\cdot', 'Operators'],
    ['\\Rightarrow \\Leftrightarrow \\to', 'Arrows'],
    ['\\therefore \\because \\forall \\exists', 'Logic'],
    ['\\in \\subset \\cup \\cap \\emptyset', 'Sets'],
  ],
  'Matrices, vectors, geometry': [
    ['\\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}', '& = next column, \\\\ = next row'],
    ['\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}', 'Determinant'],
    ['\\begin{cases} x+y=5 \\\\ x-y=1 \\end{cases}', 'Simultaneous equations'],
    ['\\vec{F} = m\\vec{a}', 'Vector'],
    ['\\angle ABC = 90^{\\circ}', 'Angle'],
    ['\\triangle ABC \\cong \\triangle PQR', 'Triangles'],
    ['V = 230\\,\\text{V}', '\\text{} writes normal words'],
  ],
}

// Insert > Command block: [lines to type, what it does]
export const BLOCK: [string, string][] = [
  ['# Question 1', '# makes a text line'],
  ['2x = 12.5', 'Solves a linear equation'],
  ['a = 5\nb = a^2\nb + 1', 'Variables work from line to line inside one block'],
  ['integrate(x^2, x, 0, 1)', 'Every calculator function works here'],
  ['f(t) = t^2 + 1\nf(3)', 'Your own function'],
  ['A = [[1,2],[3,4]]\ninv(A)', 'Matrices'],
  ['plot sin(x); x/2', 'Draws graphs; separate them with ;'],
]

// newer features, shown in the Guide tab too
Object.assign(GUIDE, {
  'Solver': ['Step-by-step: Equations (linear, quadratic, simultaneous), Derivative, Integral, Determinant, Inverse matrix', 'Integral: x^2 or x^2, 0, 1 for limits', 'Matrix: one row per line, numbers separated by spaces', 'Press an Example button to try it'],
  'Engineering': ['Electrical, Electronics, Mechanical, Fluid power, Control and Robotics calculators', 'Search or pick a group; results change as you type', 'Copy report copies inputs and results', 'Estimates only: check real designs against standards and data sheets'],
  'Computer': ['Bits and numbers, Text as bytes, Pixels and filters, Colour, Logic gates, Adder, CPU', 'CPU instructions: LOAD, READ, STORE, ADD, SUB, JNZ, OUT, HALT'],
  'Keyboard': ['( [ { " close themselves; Backspace inside an empty pair removes both', 'Alt+1…6 tabs', 'Alt+L clear row, Alt+C copy answer, Alt+Delete delete row', 'Alt+Q equation, Alt+K command block, Alt+G data lab', 'Alt+/ shows the list; Ctrl+. superscript, Ctrl+, subscript'],
})
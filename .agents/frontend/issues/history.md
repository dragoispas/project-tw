# History

Shipped frontend decisions get a short entry here: what changed, and why. An entry moves to a file beside this one only while the code still has to obey it. [textfield-autofill.md](textfield-autofill.md) is that kind of constraint.

## Glass variant removed

Button, Chip, Ribbon, Card, Switch, and Dialog no longer offer a `glass` color or variant. The atoms applied a `glass` class and `--glass-*` variables, and no stylesheet defined that class, so the variant painted nothing. Callers use the remaining colors and `custom`.

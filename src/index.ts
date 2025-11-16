const STD_COMMISSION = 1;

export { };

let reserves: any = {
    "CASH": { "D": [], "A": [] },
    "COMS": { "D": [], "A": [] },
}

let accounts: any = {
    "01": { "D": [], "A": [] },
    "02": { "D": [], "A": [] },
    "03": { "D": [], "A": [] },
    "04": { "D": [], "A": [] },
}

async function execute(cmd: string[]) {
    if (cmd[0] === "mov") { await cmd_MOV(cmd); return; }
    if (cmd[0] === "add") { await cmd_ADD(cmd); return; }
    if (cmd[0] === "out") { await cmd_OUT(cmd); return; }
}

async function cmd_ADD(args: string[]) {
    let amount = args[1];
    let to_acc = args[2];

    reserves["CASH".toUpperCase()]["A"].push(Number(amount));
    accounts[to_acc.toUpperCase()]["A"].push(STD_COMMISSION);
    accounts[to_acc.toUpperCase()]["D"].push(Number(amount));
    reserves["COMS".toUpperCase()]["D"].push(STD_COMMISSION);

    console.log(`A total of ${amount}$ was deposited by #${to_acc} in cash.`);
}

async function cmd_OUT(args: string[]) {
    let amount = args[1];
    let fr_acc = args[2];

    accounts[fr_acc.toUpperCase()]["A"].push(Number(amount));
    accounts[fr_acc.toUpperCase()]["A"].push(STD_COMMISSION);
    reserves["CASH".toUpperCase()]["D"].push(Number(amount));
    reserves["COMS".toUpperCase()]["D"].push(STD_COMMISSION);

    console.log(`A total of ${amount}$ was withdrawn by #${fr_acc} in cash.`);
}

async function cmd_MOV(args: string[]) {
    let amount = args[1];
    let fr_acc = args[2];
    let to_acc = args[3];

    const BALANCE = await get_balance(fr_acc);
    const MINIMAL = Number(amount) + STD_COMMISSION;
    if (BALANCE < MINIMAL) {
        console.log(`Balance of #${fr_acc} is insufficient to cover a ${MINIMAL}$ transaction.`);
        return;
    }

    accounts[fr_acc.toUpperCase()]["A"].push(Number(amount));
    accounts[fr_acc.toUpperCase()]["A"].push(STD_COMMISSION);
    accounts[to_acc.toUpperCase()]["D"].push(Number(amount));
    reserves["COMS".toUpperCase()]["D"].push(STD_COMMISSION);

    console.log(`Moved ${amount}$ from #${fr_acc} to #${to_acc} successfully.`);
}

async function get_balance(acc: string) {
    let d_sum: number = 0;
    let a_sum: number = 0;
    accounts[acc]["D"].forEach((d: number) => { d_sum += d; });
    accounts[acc]["A"].forEach((a: number) => { a_sum += a; });

    return Number(d_sum - a_sum);
}

async function get_reserve(acc: string) {
    let d_sum: number = 0;
    let a_sum: number = 0;
    reserves[acc]["D"].forEach((d: number) => { d_sum += d; });
    reserves[acc]["A"].forEach((a: number) => { a_sum += a; });

    return Number(d_sum - a_sum);
}

// list of random operations
let operations: any = [
    "add 9000 01",
    "mov 4000 01 02",
    "mov 200 02 03",
    "out 1000 01",
    "add 5000 04",
    "mov 1245 04 02",
]

// print all balances
console.clear();
for await (const op of operations) { await execute(op.split(" ")); }
console.log("\n");
console.log("01's:", await get_balance("01"));
console.log("02's:", await get_balance("02"));
console.log("03's:", await get_balance("03"));
console.log("04's:", await get_balance("04"));
console.log("--------------------------");
console.log("Cash in reserves:", Math.abs(await get_reserve("CASH")));
console.log("Generated commissions:", await get_reserve("COMS"));
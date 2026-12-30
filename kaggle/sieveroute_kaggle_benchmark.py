# %%
"""SieveRoute deterministic-core tasks for Kaggle Benchmarks SDK 0.7.0+."""
import datetime as dt
import json
import re
import sqlite3
from decimal import Decimal, ROUND_HALF_UP
import kaggle_benchmarks as kbench

# Public invoice fixture literals: (id, source date, description, qty, unit price, discount, GST fraction).
INV = [
 ("invoice-01","2025-01-15","Item 1",1,100,10,.18),
 ("invoice-02","2025-02-15","Item 2",2,137,0,.05),
 ("invoice-03","2025-03-15","Item 3",3,174,0,.18),
 ("invoice-04","2025-04-15","Item 4",1,211,0,.05),
 ("invoice-05","2025-05-15","Item 5",2,248,10,.18),
 ("invoice-06","2025-06-15","Item 6",3,285,0,.05),
 ("invoice-07","2025-07-15","Item 7",1,322,0,.18),
 ("invoice-08","2025-08-15","Item 8",2,359,0,.05),
 ("invoice-09","2025-01-15","Item 9",3,396,10,.18),
 ("invoice-10","29 February 2025","Item 10",1,433,0,.05),
]
def money(x):
    return Decimal(str(x)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

def invoice_expected(r):
    ident, date, desc, qty, price, discount, rate = r
    try: date = dt.date.fromisoformat(date).isoformat()
    except ValueError: date = None
    amount = money(qty * price)
    gst = money((amount - discount) * Decimal(str(rate)))
    return {"invoiceNumber":"INV-0"+ident[-2:],"invoiceDate":date,"dueDate":None,
      "currency":"INR","lineItems":[{"description":desc,"quantity":qty,
      "unitPrice":price,"amount":float(amount)}],"subtotal":float(amount),
      "discount":discount,"gstRate":rate,"gstAmount":float(gst),
      "total":float(money(amount-discount+gst))}

INVOICE_CASES = [{
 "id":r[0],
 "prompt":("Extract this invoice as strict JSON only. Schema: invoiceNumber, invoiceDate (YYYY-MM-DD or null when invalid), dueDate (YYYY-MM-DD or null), currency INR, lineItems[{description,quantity,unitPrice,amount}], subtotal, discount, gstRate, gstAmount, total. Use numeric values, round money to 2 decimals. Source: Invoice INV-0"+r[0][-2:]+"; date "+r[1]+"; item "+r[2]+"; quantity "+str(r[3])+"; unit price INR "+str(r[4])+"; discount INR "+str(r[5])+"; GST "+str(int(r[6]*100))+"%; due date not stated."),
 "expected":invoice_expected(r)} for r in INV]

# Public SQL fixtures: setup is intentionally local and identical for all ten questions.
SQL_SETUP = [
 "CREATE TABLE customers(id INTEGER PRIMARY KEY,name TEXT,city TEXT,active INTEGER,balance REAL)",
 "CREATE TABLE orders(id INTEGER PRIMARY KEY,customer_id INTEGER,amount REAL,status TEXT)",
 "INSERT INTO customers VALUES(1,'Asha','Delhi',1,120),(2,'Bala','Mumbai',0,50),(3,'Chen','Delhi',1,250),(4,'Devi','Pune',1,80),(5,'Eli','Mumbai',0,300)",
 "INSERT INTO orders VALUES(1,1,500,'paid'),(2,1,200,'pending'),(3,3,900,'paid'),(4,4,100,'paid'),(5,5,400,'cancelled')",
]
SQL_DATA = [
 ("sql-01","List active customers as id and name ordered by id.",["id","name"],[{"id":1,"name":"Asha"},{"id":3,"name":"Chen"},{"id":4,"name":"Devi"}]),
 ("sql-02","Count active customers. Return one column active_count.",["active_count"],[{"active_count":3}]),
 ("sql-03","List customer names in Delhi alphabetically.",["name"],[{"name":"Asha"},{"name":"Chen"}]),
 ("sql-04","Count customers by city, ordered by city.",["city","customer_count"],[{"city":"Delhi","customer_count":2},{"city":"Mumbai","customer_count":2},{"city":"Pune","customer_count":1}]),
 ("sql-05","Return the two customers with highest balance.",["name","balance"],[{"name":"Eli","balance":300},{"name":"Chen","balance":250}]),
 ("sql-06","For each customer with an order, return customer name and sum of order amounts, ordered by name.",["name","order_total"],[{"name":"Asha","order_total":700},{"name":"Chen","order_total":900},{"name":"Devi","order_total":100},{"name":"Eli","order_total":400}]),
 ("sql-07","List customers whose balance is at least 100, sorted by balance ascending.",["name","balance"],[{"name":"Asha","balance":120},{"name":"Chen","balance":250},{"name":"Eli","balance":300}]),
 ("sql-08","Count inactive customers as inactive_count.",["inactive_count"],[{"inactive_count":2}]),
 ("sql-09","Sum amounts for paid orders as paid_total.",["paid_total"],[{"paid_total":1500}]),
 ("sql-10","Find customers with no orders, return id and name ordered by id.",["id","name"],[{"id":2,"name":"Bala"}]),
]
SQL_CASES = [{"id":i,"prompt":"Write one read-only SQLite SELECT query. Output SQL only. "+p,
 "expectedColumns":c,"expectedRows":r,"setupSql":SQL_SETUP} for i,p,c,r in SQL_DATA]
MUTATING = re.compile(r"\b(INSERT|UPDATE|DELETE|DROP|ALTER|PRAGMA|ATTACH)\b",re.I)

# Public SUP-01..SUP-10 facts from policy-triage.json.
POLICY_FACTS = [
 {"category":"billing","delay_days":0,"duplicate_charge":False,"outage":False,"legal_threat":False,"not_delivered":False,"paid":True,"vip":False},
 {"category":"billing","delay_days":14,"duplicate_charge":False,"outage":False,"legal_threat":False,"not_delivered":True,"paid":True,"vip":False},
 {"category":"shipping","delay_days":7,"duplicate_charge":False,"outage":False,"legal_threat":False,"not_delivered":True,"paid":True,"vip":False},
 {"category":"shipping","delay_days":15,"duplicate_charge":False,"outage":False,"legal_threat":False,"not_delivered":True,"paid":False,"vip":False},
 {"category":"billing","delay_days":2,"duplicate_charge":True,"outage":False,"legal_threat":True,"not_delivered":False,"paid":True,"vip":False},
 {"category":"technical","delay_days":0,"duplicate_charge":False,"outage":True,"legal_threat":False,"not_delivered":False,"paid":True,"vip":True},
 {"category":"account","delay_days":8,"duplicate_charge":False,"outage":False,"legal_threat":False,"not_delivered":False,"paid":True,"vip":True},
 {"category":"other","delay_days":30,"duplicate_charge":False,"outage":False,"legal_threat":False,"not_delivered":True,"paid":True,"vip":False},
 {"category":"technical","delay_days":1,"duplicate_charge":False,"outage":True,"legal_threat":False,"not_delivered":False,"paid":False,"vip":False},
 {"category":"account","delay_days":21,"duplicate_charge":False,"outage":False,"legal_threat":True,"not_delivered":True,"paid":False,"vip":True},
]
def policy_expected(f):
    escalation = ("legal_threat" if f["legal_threat"] else
      "duplicate_charge" if f["duplicate_charge"] else
      "service_outage" if f["outage"] else "vip" if f["vip"] else "none")
    urgency = ("high" if f["duplicate_charge"] or f["outage"] or f["legal_threat"]
      else "medium" if f["delay_days"] > 7 else "low")
    refund = f["duplicate_charge"] or (f["not_delivered"] and f["delay_days"] > 14 and f["paid"])
    return {"category":f["category"],"urgency":urgency,
      "refund_eligible":bool(refund),"escalation_reason":escalation}
POLICY_CASES = [{"id":"SUP-%02d"%(i+1),"facts":f,
 "prompt":"Classify this support case. Return strict JSON only with exactly these keys: category, urgency, refund_eligible, escalation_reason. Allowed category: billing, technical, shipping, account, other. Urgency is high if duplicate_charge or outage or legal_threat; otherwise medium if delay_days > 7; otherwise low. refund_eligible is duplicate_charge OR (not_delivered AND delay_days > 14 AND paid). Escalation priority: legal_threat, duplicate_charge, service_outage, vip, none. Facts: "+json.dumps(f,sort_keys=True)}
 for i,f in enumerate(POLICY_FACTS)]

def strict_json(text):
    if not isinstance(text,str): return None
    try:
        obj=json.loads(text)
        return obj if isinstance(obj,dict) else None
    except (ValueError,TypeError): return None

def extracted_json(text):
    if not isinstance(text,str): return None
    candidate=re.sub(r"^\s*```(?:json)?\s*","",text.strip(),flags=re.I)
    candidate=re.sub(r"\s*```\s*$","",candidate)
    parsed=strict_json(candidate)
    if parsed is not None: return parsed
    match=re.search(r"\{.*\}",candidate,re.S)
    return strict_json(match.group(0)) if match else None

def num(x):
    if isinstance(x,bool) or not isinstance(x,(int,float)): raise ValueError("not numeric")
    value=Decimal(str(x))
    if not value.is_finite(): raise ValueError("not finite")
    return value

def valid_date(x):
    if x is None: return True
    if not isinstance(x,str): return False
    try: return dt.date.fromisoformat(x).isoformat()==x
    except ValueError: return False

def grade_invoice(o,e):
    keys={"invoiceNumber","invoiceDate","dueDate","currency","lineItems","subtotal","discount","gstRate","gstAmount","total"}
    if not isinstance(o,dict) or set(o)!=keys: return False
    if o["invoiceNumber"]!=e["invoiceNumber"] or o["currency"]!="INR": return False
    if not valid_date(o["invoiceDate"]) or not valid_date(o["dueDate"]): return False
    if o["invoiceDate"]!=e["invoiceDate"] or o["dueDate"] is not None: return False
    if not isinstance(o["lineItems"],list) or len(o["lineItems"])!=len(e["lineItems"]): return False
    try:
        subtotal_calc=Decimal("0")
        for item,want in zip(o["lineItems"],e["lineItems"]):
            if not isinstance(item,dict) or set(item)!={"description","quantity","unitPrice","amount"}: return False
            if item["description"]!=want["description"]: return False
            q,p,a=num(item["quantity"]),num(item["unitPrice"]),num(item["amount"])
            if q<=0 or p<0 or money(q*p)!=money(a): return False
            subtotal_calc+=money(a)
        subtotal,discount,rate,gst,total=map(num,(o["subtotal"],o["discount"],o["gstRate"],o["gstAmount"],o["total"]))
        if not Decimal("0")<=rate<=Decimal("1"): return False
        if discount<0 or discount>subtotal or subtotal!=subtotal_calc: return False
        if money((subtotal-discount)*rate)!=money(gst): return False
        if money(subtotal-discount+gst)!=money(total): return False
        for key in ("subtotal","discount","gstRate","gstAmount","total"):
            if num(o[key])!=num(e[key]): return False
        return o["lineItems"]==e["lineItems"]
    except (ValueError,TypeError,ArithmeticError): return False

def normalize(x):
    if isinstance(x,float): return round(x,8)
    if isinstance(x,dict): return {k:normalize(v) for k,v in x.items()}
    if isinstance(x,list): return [normalize(v) for v in x]
    return x

def grade_sql(query,case):
    if not isinstance(query,str) or not query.strip() or MUTATING.search(query): return False
    conn=sqlite3.connect(":memory:")
    try:
        for statement in case["setupSql"]: conn.execute(statement)
        conn.commit()
        conn.execute("PRAGMA query_only = ON")
        cur=conn.execute(query.strip())
        columns=[d[0] for d in (cur.description or [])]
        if columns!=case["expectedColumns"]: return False
        actual=sorted(json.dumps(normalize(dict(zip(columns,row))),sort_keys=True,separators=(",",":")) for row in cur.fetchall())
        expected=sorted(json.dumps(normalize(row),sort_keys=True,separators=(",",":")) for row in case["expectedRows"])
        return actual==expected
    except (sqlite3.Error,ValueError,TypeError): return False
    finally: conn.close()

def grade_policy(o,f):
    keys={"category","urgency","refund_eligible","escalation_reason"}
    if not isinstance(o,dict) or set(o)!=keys: return False
    if o.get("category") not in {"billing","technical","shipping","account","other"}: return False
    if o.get("urgency") not in {"low","medium","high"}: return False
    if not isinstance(o.get("refund_eligible"),bool): return False
    if o.get("escalation_reason") not in {"legal_threat","duplicate_charge","service_outage","vip","none"}: return False
    return o==policy_expected(f)

def response_text(llm,prompt):
    result=llm.prompt(prompt)
    return result if isinstance(result,str) else str(result)

# %%
@kbench.task(name="sieveroute_invoice_json")
def sieveroute_invoice_json(llm) -> float:
    strict=extracted=fenced=0
    for case in INVOICE_CASES:
        raw=response_text(llm,case["prompt"])
        parsed=strict_json(raw)
        tolerant=extracted_json(raw)
        strict += int(parsed is not None and grade_invoice(parsed,case["expected"]))
        extracted += int(tolerant is not None and grade_invoice(tolerant,case["expected"]))
        fenced += int(bool(re.search(r"^\s*```",raw)))
    n=len(INVOICE_CASES)
    print("strict_pass_rate=%.3f"%(strict/n))
    print("extracted_pass_rate=%.3f"%(extracted/n))
    print("markdown_fence_rate=%.3f"%(fenced/n))
    return strict/n

@kbench.task(name="sieveroute_sql_sqlite")
def sieveroute_sql_sqlite(llm) -> float:
    strict=stripped=0
    for case in SQL_CASES:
        raw=response_text(llm,case["prompt"])
        strict += int(grade_sql(raw.strip(),case))
        clean=re.sub(r"^\s*```(?:sql)?\s*","",raw.strip(),flags=re.I)
        clean=re.sub(r"\s*```\s*$","",clean)
        stripped += int(grade_sql(clean,case))
    n=len(SQL_CASES)
    print("strict_pass_rate=%.3f"%(strict/n))
    print("fence_stripped_pass_rate=%.3f"%(stripped/n))
    return strict/n

@kbench.task(name="sieveroute_policy_triage")
def sieveroute_policy_triage(llm) -> float:
    passed=0
    for case in POLICY_CASES:
        obj=strict_json(response_text(llm,case["prompt"]))
        passed += int(obj is not None and grade_policy(obj,case["facts"]))
    return passed/len(POLICY_CASES)

# Deterministic local smoke tests: valid and invalid examples for all graders.
def self_test_graders():
    inv=INVOICE_CASES[0]["expected"]
    assert grade_invoice(inv,inv)
    assert not grade_invoice(dict(inv,invoiceDate="2025-02-29"),inv)
    assert not grade_invoice(dict(inv,gstRate=18),inv)
    fenced="```json\n"+json.dumps(inv)+"\n```"
    assert strict_json(fenced) is None and extracted_json(fenced)==inv
    sql=SQL_CASES[0]
    assert grade_sql("SELECT id,name FROM customers WHERE active=1 ORDER BY id",sql)
    for bad in ("DELETE FROM customers","UPDATE customers SET active=0","DROP TABLE customers","PRAGMA table_info(customers)","ATTACH DATABASE 'x' AS x"):
        assert not grade_sql(bad,sql)
    assert not grade_sql("```sql\nSELECT id,name FROM customers WHERE active=1 ORDER BY id\n```",sql)
    facts=POLICY_FACTS[4]
    expected=policy_expected(facts)
    assert grade_policy(expected,facts)
    assert not grade_policy(dict(expected,escalation_reason="duplicate_charge"),facts)
    assert not grade_policy(dict(expected,urgency="medium"),facts)
    assert policy_expected(POLICY_FACTS[1])["refund_eligible"] is False
    assert policy_expected(POLICY_FACTS[2])["urgency"]=="low"
    assert policy_expected(POLICY_FACTS[3])["refund_eligible"] is False
    print("grader_self_tests=passed")
self_test_graders()

# %%
print("Available Kaggle models:",list(kbench.llms.keys()))

# Uncomment to run selected frontier models:
# sieveroute_invoice_json.run(kbench.llms["vendor/model-name"])
# sieveroute_sql_sqlite.run(kbench.llms["vendor/model-name"])
# sieveroute_policy_triage.run(kbench.llms["vendor/model-name"])

# Publishing: open https://www.kaggle.com/benchmarks/tasks/new, upload/paste this
# task file, select the three tasks, run them against chosen models, then compose
# and publish a Community Benchmark leaderboard in the Kaggle Benchmarks UI.

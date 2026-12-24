import json
import math
from datetime import date, datetime, timedelta, timezone
import openpyxl
import yfinance as yf

IST = timezone(timedelta(hours=5, minutes=30))

def to_num(val):
    if val is None:
        return None
    if isinstance(val, (int, float)):
        return None if math.isnan(val) else float(val)
    s = str(val).replace("₹", "").replace(",", "").strip()
    try:
        return float(s) if s else None
    except ValueError:
        return None

def fmt_date(val):
    if val is None:
        return ""
    if isinstance(val, (datetime, date)):
        return val.strftime("%d %b %y")
    s = str(val).strip()
    return "" if s.lower() in ("", "none", "nan") else s

def fmt_inr(val):
    if val is None:
        return "--"
    txt = f"{val:,.2f}".rstrip("0").rstrip(".")
    return f"₹{txt}"

def pick_first(df, keys):
    if df is None or df.empty:
        return None
    for k in keys:
        if k in df.index:
            for v in df.loc[k].tolist():
                num = to_num(v)
                if num is not None:
                    return num
    return None

def calc_roce(ticker, info):
    try:
        ebit = pick_first(ticker.income_stmt, ["EBIT", "Operating Income"])
        assets = pick_first(ticker.balance_sheet, ["Total Assets"])
        curr_liab = pick_first(ticker.balance_sheet, ["Current Liabilities", "Total Current Liabilities"])
        if ebit is not None and assets is not None and curr_liab is not None:
            cap_emp = assets - curr_liab
            if cap_emp > 0:
                return f"{(ebit / cap_emp) * 100:.1f}%"
    except Exception:
        pass
    roe = to_num(info.get("returnOnEquity"))
    if roe is not None:
        return f"{roe * 100:.1f}% (ROE)"
    return "--"

def fetch_stock_metrics(symbol):
    out = {"cmp": None, "sector": "--", "pe": "--", "roce": "--", "qly": "--"}
    try:
        tk = yf.Ticker(f"{symbol}.NS")
        info = tk.info or {}
        cmp_val = to_num(info.get("currentPrice") or info.get("regularMarketPrice") or info.get("previousClose"))
        if cmp_val is None:
            cmp_val = to_num(getattr(tk, "fast_info", {}).get("lastPrice"))
        out["cmp"] = cmp_val
        out["sector"] = str(info.get("sector") or info.get("industry") or "--").strip()
        pe_val = to_num(info.get("trailingPE") or info.get("forwardPE"))
        if pe_val is not None and pe_val > 0:
            out["pe"] = f"{pe_val:.1f}"
        out["roce"] = calc_roce(tk, info)
        q_earn = to_num(info.get("earningsQuarterlyGrowth"))
        q_rev = to_num(info.get("revenueGrowth"))
        if q_earn is not None:
            out["qly"] = f"PAT {q_earn * 100:+.1f}%"
        elif q_rev is not None:
            out["qly"] = f"Rev {q_rev * 100:+.1f}%"
    except Exception as e:
        print(f"Fetch warning for {symbol}: {e}")
    return out

def main():
    wb = openpyxl.load_workbook("personal_log.xlsx", data_only=True)
    ws = wb["Trades"] if "Trades" in wb.sheetnames else wb.active
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        return

    hdr = {str(h).strip().lower(): i for i, h in enumerate(rows[0]) if h is not None}
    get = lambda r, k: r[hdr[k]] if k in hdr and hdr[k] < len(r) else None

    holdings, sold = [], []
    for r in rows[1:]:
        raw_sym = get(r, "symbol")
        if raw_sym is None or not str(raw_sym).strip():
            continue
        sym = str(raw_sym).strip().upper().replace(".NS", "")
        b_price = to_num(get(r, "bought_price"))
        b_date = fmt_date(get(r, "bought_date"))
        s_price = to_num(get(r, "sold_price"))
        s_date = fmt_date(get(r, "sold_date"))
        roce_ovr = fmt_date(get(r, "roce_override"))
        qly_ovr = fmt_date(get(r, "qly_result_override"))

        is_sold = s_price is not None and s_price > 0
        m = fetch_stock_metrics(sym)
        cmp_val = m["cmp"]

        profit_str = "--"
        if b_price and b_price > 0:
            ref = s_price if is_sold else cmp_val
            if ref is not None:
                profit_str = f"{((ref - b_price) / b_price) * 100:+.1f}%"

        entry = {
            "stock": sym,
            "sector": m["sector"],
            "status": "Sold" if is_sold else "Holding",
            "boughtPrice": fmt_inr(b_price),
            "boughtDate": b_date,
            "soldPrice": fmt_inr(s_price) if is_sold else "--",
            "soldDate": s_date if is_sold else "",
            "cmp": fmt_inr(cmp_val),
            "profit": profit_str,
            "pe": m["pe"],
            "roce": roce_ovr if roce_ovr else m["roce"],
            "qlyResult": qly_ovr if qly_ovr else m["qly"],
        }
        (sold if is_sold else holdings).append(entry)

    with open("data.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    data["personalLog"] = holdings + sold
    data["personalLogUpdated"] = datetime.now(IST).strftime("%d %b %Y, %I:%M %p IST")

    with open("data.json", "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")

    print(f"Updated personalLog: {len(holdings)} holding(s), {len(sold)} sold.")

if __name__ == "__main__":
    main()
# END OF UPDATE_LOG.PY

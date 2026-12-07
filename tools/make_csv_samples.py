"""Makes data/placement.csv and data/bills.csv:  python tools/make_csv_samples.py data
Two sample CSVs for "Bring your own CSV" (made-up data, seeded):
placement.csv: 400 final-year students, deliberately messy (an ID column, a constant column, '?' and blanks,
               a leaky column: salary exists only for placed students).
bills.csv:     300 kirana bills, items separated by ';' (for the Unit II steps)."""
import random, math, csv, sys, os
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
r = random.Random(2026)

depts = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS']
dept_eff = {'CSE': 0.5, 'AIDS': 0.4, 'ECE': 0.2, 'EEE': -0.1, 'MECH': -0.3, 'CIVIL': -0.4}
cities = ['Puducherry', 'Chennai', 'Cuddalore', 'Villupuram', 'Karaikal', 'Tindivanam']
rows = []
for i in range(400):
    dept = r.choice(depts)
    cgpa = round(min(9.9, max(5.0, r.gauss(7.4, 0.9))), 2)
    att = int(min(100, max(45, r.gauss(80, 10))))
    backlogs = max(0, int(r.gauss(0.8, 1.2))) if cgpa < 7.5 else max(0, int(r.gauss(0.1, 0.5)))
    intern = 'yes' if r.random() < 0.35 + 0.08 * (cgpa - 7.4) else 'no'
    certs = max(0, int(r.gauss(2, 1.3)))
    mock = int(min(100, max(10, r.gauss(55 + 8 * (cgpa - 7.4), 14))))
    z = 1.3 * (cgpa - 7.4) + 0.035 * (att - 80) - 0.7 * backlogs + 0.9 * (intern == 'yes') + 0.035 * (mock - 55) + 0.15 * certs + dept_eff[dept] - 0.45 + r.gauss(0, 0.9)
    placed = 'yes' if z > 0 else 'no'
    salary = round(max(2.4, 3.2 + 0.9 * (cgpa - 7) + 0.02 * (mock - 55) + 0.6 * (dept in ('CSE', 'AIDS')) + r.gauss(0, 0.6)), 1) if placed == 'yes' else ''
    rows.append({'roll_no': f'21AD{1001 + i}', 'college': 'SMVEC', 'gender': r.choice(['F', 'M']), 'dept': dept, 'city': r.choice(cities),
                 'cgpa': cgpa, 'attendance_pct': att, 'backlogs': backlogs, 'internship': intern, 'certifications': certs,
                 'mock_score': mock, 'salary_lpa': salary, 'placed': placed})
# the mess: blanks and '?' in a few columns
for row in r.sample(rows, 18): row['cgpa'] = ''
for row in r.sample(rows, 12): row['attendance_pct'] = '?'
for row in r.sample(rows, 9): row['mock_score'] = ''
for row in r.sample(rows, 7): row['internship'] = ''
with open(os.path.join(out, 'placement.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
yes = sum(x['placed'] == 'yes' for x in rows)
print('placement.csv', len(rows), 'rows, placed', yes, f'({yes / len(rows):.0%})')

# bills: a few real "bought together" groups plus random items
base = ['rice', 'dal', 'oil', 'salt', 'sugar', 'tea powder', 'milk', 'bread', 'eggs', 'onion', 'tomato', 'curd', 'biscuits', 'soap', 'shampoo', 'atta', 'rava', 'coffee powder', 'banana', 'chips']
groups = [(['bread', 'eggs', 'milk'], 0.16), (['tea powder', 'sugar', 'milk'], 0.18), (['rice', 'dal'], 0.22), (['onion', 'tomato'], 0.2), (['soap', 'shampoo'], 0.1), (['rava', 'curd'], 0.08)]
bills = []
for i in range(300):
    b = set()
    for items, p in groups:
        if r.random() < p:
            b.update(it for it in items if r.random() < 0.85)
    for _ in range(r.choice([1, 1, 2, 2, 3, 4])):
        b.add(r.choice(base))
    bills.append(sorted(b))
with open(os.path.join(out, 'bills.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['bill_no', 'items'])
    for i, b in enumerate(bills): w.writerow([f'B{501 + i}', ';'.join(b)])
print('bills.csv', len(bills), 'bills, avg items', round(sum(map(len, bills)) / len(bills), 2))

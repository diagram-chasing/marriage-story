"""Compile draft aggregates into the JSON files imported by the story."""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'src/lib/data'
UPDATE = 'new-sources-2026-12-16/'


def rows(stem):
    with (ROOT / 'data' / f'{stem}.csv').open(encoding='utf-8-sig') as source:
        return list(csv.DictReader(source))


def save(name, data):
    (OUTPUT / f'{name}.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n')


def states():
    # Locations are fixed so that changes to the rates never shift the map.
    atlas = json.loads((ROOT / 'scripts/atlas.json').read_text())
    local = {r['state']: int(r['value']) for r in rows('marriage_practice_by_state')
             if r['indicator'] == 'married_within_own_village_or_town_pct'}
    source = {r['eci_code']: r for r in rows('states_marriage_and_removal')}
    # Gujarat's pre-SIR roll arrived after the original state table.
    gj = next(r for r in rows(UPDATE + 'siblings_gujarat_ratios')
              if r['district'] == 'ALL' and r['measure'] == 'sisters vs brothers: same house and parent')
    source[gj['state']].update(sisters_removed_pct=round(float(gj['pct_1']), 1),
                               brothers_removed_pct=round(float(gj['pct_0']), 1),
                               gap_same_parent_pts=round(float(gj['rd_per100']), 1))
    codes = {r['state_code']: code for code, r in source.items()}
    pools = {code: [[], []] for code in source}
    for row in rows('name_pools_by_state'):
        code = codes.get(row['state_code'])
        if code and row['role'] in ('young_woman', 'young_man'):
            pool = pools[code][int(row['role'] == 'young_man')]
            if row['name'] not in pool:
                pool.append(row['name'])

    for state in atlas:
        row = source.pop(state['code'], None)
        if row and row['sisters_removed_pct'] and row['brothers_removed_pct']:
            state.update(name=row['state'], abbreviation=row['state_code'],
                         local=local.get(row['state']),
                         sisters=float(row['sisters_removed_pct']),
                         brothers=float(row['brothers_removed_pct']),
                         gap=float(row['gap_same_parent_pts']))
    assert not source and sum('sisters' in s for s in atlas) == 31
    assert all(all(pair) for pair in pools.values())
    save('states', atlas)
    save('pools', pools)


def band(age, left, right):
    return dict(age=age.replace('-', '–'), left=float(left), right=float(right))


def age_rows(stem, metric):
    return [band(r['age'], r[f'women_{metric}_pct'], r[f'men_{metric}_pct']) for r in rows(stem)]


def figures():
    memo = rows('up_process_memo_figures')
    values = {r['measure']: r for r in memo}

    def rate(key):
        return float(values[key]['value'])

    def pair(key):
        # The men's rate appears in the notes column for these comparisons.
        return [rate(key), float(values[key]['note'].removeprefix('men '))]

    flow = dict(before=rate('entries on the roll before the SIR'),
                left=rate('removed before the draft (ASDD list)'),
                draft=rate('draft roll (6 Jan 2026)'),
                deleted=rate('struck off at the final stage'),
                added=rate('added on the final roll'),
                notice=rate('draft electors sent any notice'))
    reasons = [dict(label=r['measure'].split()[-1].capitalize(), total=r['value']+' '+r['unit'],
                    share=round(float(r['value'])*(100 if r['unit']=='crore' else 1)/flow['left']))
               for r in memo if r['beat']=='reasons']
    groups = {r['group']: dict(all=float(r['removed_pct']), shift=float(r['removed_as_shifted_pct']),
                               other=float(r['removed_other_reasons_pct']))
              for r in rows('three_groups_by_state_statutory') if r['state_code']=='ALL'}
    # The realigned file provides shifted rates for women only.
    pooled = {r['group']: r for r in rows(UPDATE + 'three_groups_pooled_31_states_gj_realigned')}
    women = pooled['women listed with a parent']
    for key, row in [('daughter', women), ('wife', pooled['women listed with a husband'])]:
        total = float(row['left_off_pct'])
        shifted = float(row['left_off_as_shifted_pct'])
        groups[key] = dict(all=round(total, 1), shift=round(shifted, 1), other=round(total - shifted, 1))
    groups['son']['all'] = round(float(pooled['men listed with a parent']['left_off_pct']), 1)
    groups['son']['shift'] = round(groups['son']['all'] - groups['son']['other'], 1)
    actual = int(women['left_off'])
    expected = int(pooled['women listed with a parent: expected at the husband-listed rate']['left_off'])
    # Calculate the difference before rounding each amount to the nearest lakh.
    counts = dict(listed=round(int(women['n']), -5), actual=round(actual, -5),
                  expected=round(expected, -5), difference=round(actual - expected, -5))
    siblings = {r['group']: r for r in rows(UPDATE + 'siblings_pooled_31_states')}
    rates = [round(100 * int(r['removed']) / int(r['n']), 1)
             for r in (siblings['sisters'], siblings['brothers'])]
    daughters = [band(r['age_band'], r['removed_pct'], r['removed_as_shifted_pct'])
                 for r in rows('removal_by_age_and_group_statutory') if r['state_code']=='UP'
                 and r['group']=='daughter' and r['age_band'] in ['20-24','25-29','30-34','35-39']]
    relatives = {(r['group'], r['band']): r['unmapped_notice_pct']
                 for r in rows('up_notices_by_group_statutory')}
    wives = [band(age, relatives['wife', age], relatives['son', age])
             for age in ['18-24','25-29','30-39']]
    sex_ratio = {(r['age_group'], r['roll']): round(float(r['women_per_1000_men']))
                 for r in rows('women_per_1000_men_20_states')}
    rolls = ('before', 'draft', 'final')
    young = [sex_ratio['under_40', roll] for roll in rolls]
    older = [sex_ratio['40_and_over', roll] for roll in rolls]
    assert sum(r['share'] for r in reasons)==100
    assert len(daughters)==4 and len(groups)==3
    save('figures', dict(
        flow=flow, reasons=reasons, groups=groups, counts=counts, siblings=rates,
        daughters=daughters, wives=wives,
        removed=age_rows('up_removal_by_age_sex_memo','removed'),
        notices=age_rows('up_notices_by_age_sex_memo','not_mapped'),
        young=young, older=older,
        under40=[rate('women under 40 removed'), rate('men under 40 removed')],
        shifted=pair('women under 40 removed as shifted'),
        booth=pair('women 20-29 removed in the same booths'),
        hearing=[rate('deleted: with a not mapped notice'), rate('deleted: no notice')],
        twenties=pair('deleted at 20-29 in the same booths: women')))


def forms():
    # Selected examples with a field for the number. The field can be optional.
    files = {row['file_url'].split('/')[-1]: row for row in rows('forms_recording_voter_id_number')}
    # Three adjacent labels per example. Keep the form's numbering, including
    # Meghalaya's printed order. Normalise OCR punctuation and omit fill lines.
    examples = [
        ('Punjab', 'Marriage registration', 'Punjab-Compulsary-Reg-Of-marriage.pdf',
         'From Punjab’s marriage registration form',
         ['15. Contact Phone Number', '16. Voter ID Card Number', '17. Aadhaar Number (UID)']),
        ('Chhattisgarh', 'Ration card', '2023082450.pdf',
         'From Chhattisgarh’s ration card application',
         ['5. Applicant’s date of birth as on Aadhaar', '6. Applicant’s voter ID number',
          '7. Applicant’s mobile number']),
        ('Telangana', 'Housing assistance', 'ApplicationforGrantofDoubleBedRoomHouse-ApplicationForm.pdf',
         'From Telangana’s housing assistance application',
         ['13. Number of rooms in the dwelling Unit excluding kitchen',
          '14. Voter ID Number of the Beneficiary', '15. Aadhaar Card number of Beneficiary']),
        ('Assam', 'Education loan', 'dms95_APPLICATION%20FORM%20FOR%20EDUCATION%20LOAN_1.pdf',
         'From Assam’s education loan application',
         ['14. Type of Identification Proof', '(a) Voter ID No.', '(b) Pass Port No.']),
        ('Goa', 'Farmer’s card', 'krishi-card-Application-for-individual-farmer.pdf',
         'From Goa’s farmer’s card application',
         ['Aadhar Card No*', 'EPIC No', 'Bank Name']),
        ('Haryana', 'Widow’s pension', '2021032566.pdf',
         'From Haryana’s widow’s pension application',
         ['43. Bank account number', '44. IFSC code', '45. Voter ID number']),
        ('Meghalaya', 'Residence certificate', 'Residential_Application_Form_0.pdf',
         'From Meghalaya’s residence certificate application',
         ['37. Father’s Nationality*', '38. Mother’s Name in Full', '41. Self/Parent’s/Guardian’s EPIC NO']),
        ('All India', 'Child’s passport', 'AnnexureD.pdf',
         'From the passport declaration for a child',
         ['Aadhaar Card No', 'or Voter ID Card No', 'or PAN Card No.']),
    ]
    hindi = {
        'Chhattisgarh': ['5. आधारकार्ड के अनुसार आवेदक की जन्म तिथि', '6. आवेदक का मतदाता परिचय पत्र क्रमांक',
                         '7. आवेदक का मोबाईल नंबर'],
        'Haryana': ['43. बैंक अकाउन्ट नम्बर', '44. आई०एफ०एस०सी० कोड', '45. वोटर आईडी नं०'],
    }
    fragments = []
    for state, service, file, caption, labels in examples:
        source = files[file]
        fields = []
        for label in labels:
            voter_id = 'voter id' in label.lower() or 'EPIC' in label
            number, _, text = label.partition(' ')
            if not (number.rstrip('.').isdigit() or number.startswith('(')):
                number, text = '', label
            fields.append(dict(number=number, label=text, voterId=voter_id))
        if sum(f['voterId'] for f in fields) != 1:
            raise ValueError(f'Check voter ID field in {file}')
        fragments.append(dict(state=state, service=service, caption=caption, fields=fields,
                              hindi=hindi.get(state), url=source['file_url']))
    save('voter_id_forms', fragments)


if __name__ == '__main__':
    figures()
    states()
    forms()

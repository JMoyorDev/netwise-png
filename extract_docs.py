import zipfile, os, re, sys
paths = [
    r'C:\Users\User\Documents\WPU 2026\SEMESTER 1\CBS 305 COMPUTING PROJECT I (ANALYSIS & DESIGN)\TASK 1_SUPPLIMENTARY RESOURCE\jmoyor_Task 1_Preliminary Final Year Project Description.docx',
    r'C:\Users\User\Documents\WPU 2026\SEMESTER 1\CBS 305 COMPUTING PROJECT I (ANALYSIS & DESIGN)\FEASIBILITY REPORT\jmoyor_NetWise PNG Feasibility Report_Task 2.docx',
    r'C:\Users\User\Documents\WPU 2026\SEMESTER 1\CBS 305 COMPUTING PROJECT I (ANALYSIS & DESIGN)\TASK 3 & 4\jmoyor_Task 3 & 4.docx',
    r'C:\Users\User\Documents\WPU 2026\SEMESTER 1\CBS 305 COMPUTING PROJECT I (ANALYSIS & DESIGN)\TASK 5 & 6\jmoyor_Task 5 & 6_Project Review Report.docx',
    r'C:\Users\User\Documents\WPU 2026\SEMESTER 1\CBS 305 COMPUTING PROJECT I (ANALYSIS & DESIGN)\TASK 7\jmoyor_Task 7.docx',
]
for path in paths:
    print('===', os.path.basename(path), '===')
    if not os.path.exists(path):
        print('MISSING')
        continue
    with zipfile.ZipFile(path) as z:
        text = ''
        for name in z.namelist():
            if name.endswith('.xml'):
                data = z.read(name).decode('utf-8', errors='ignore')
                text += re.sub(r'<[^>]+>', ' ', data)
        text = re.sub(r'\s+', ' ', text).strip()
        print(text[:14000])
        print('\n')

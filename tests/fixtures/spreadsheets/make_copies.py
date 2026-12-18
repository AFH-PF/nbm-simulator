# Makes the spreadsheets in this folder from the workbooks in data/workbooks/,
# with LibreOffice. It is a LibreOffice macro, not part of the app or its tests:
# README.md says how to run it. NBM_COPIES names a folder that holds the three
# workbooks and an empty folder `out`.

import os

import uno
from com.sun.star.beans import PropertyValue

FORMATS = {'xls': 'MS Excel 97', 'xlsx': 'Calc MS Excel 2007 XML', 'ods': 'calc8'}


def prop(name, value):
    result = PropertyValue()
    result.Name = name
    result.Value = value
    return result


def url(path):
    return uno.systemPathToFileUrl(path)


def open_workbook(desktop, folder, name):
    return desktop.loadComponentFromURL(url(f'{folder}/{name}.xls'), '_blank', 0, (prop('Hidden', True),))


def save(document, folder, name, extensions):
    # Who wrote and printed the workbook is not copied into the test files.
    about = document.getDocumentProperties()
    about.Author = about.ModifiedBy = about.PrintedBy = ''
    about.Title = about.Subject = about.Description = ''
    about.Keywords = ()
    for extension in extensions:
        document.storeToURL(url(f'{folder}/out/{name}.{extension}'), (prop('FilterName', FORMATS[extension]),))


def make(*args):
    desktop = XSCRIPTCONTEXT.getDesktop()  # noqa: F821, given by LibreOffice
    folder = os.environ['NBM_COPIES']
    for name in ('NBM1', 'NBM2', 'NBM2025'):
        document = open_workbook(desktop, folder, name)
        save(document, folder, name, ('xlsx', 'ods'))
        document.close(True)

    # One formula that is not Østmoe's: employment one per cent higher.
    document = open_workbook(desktop, folder, 'NBM1')
    cell = document.Sheets.getByName('NBM').getCellRangeByName('C44')
    cell.Formula = f'=({cell.Formula[1:]})*1.01'
    document.calculateAll()
    save(document, folder, 'NBM1-changed-C44', ('xls', 'xlsx', 'ods'))
    document.close(True)
    desktop.terminate()

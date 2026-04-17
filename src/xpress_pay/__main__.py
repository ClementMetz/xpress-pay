# SPDX-FileCopyrightText: 2026-present Clement Metz <clemetz92@gmail.com>
#
# SPDX-License-Identifier: MIT
import sys

if __name__ == "__main__":
    from xpress_pay.cli import xpress_pay

    sys.exit(xpress_pay())

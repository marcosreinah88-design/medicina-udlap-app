#!/bin/bash
cd /tmp/claude-0/img
./rv.sh "$@" | grep -v '^$'
python3 sheet.py s.png "$@"

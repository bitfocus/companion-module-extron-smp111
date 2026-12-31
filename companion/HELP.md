# Extron SMP 111

Controls the Extron SMP 111 streaming media processor over Telnet.

## Configuration

- **Address**: the IP address or hostname of the SMP 111.
- **Admin or user password**: leave it empty if the SMP 111 has no password.

## Actions

- **Stop/Record/Pause**
- **Mark recording**
- **Extend a scheduled recording** by up to 60 minutes.
- **RTMP Push Stream On/Off**
- **Recall a saved input preset**, **stream preset** or **encoder preset**

## Feedbacks

- **Record state**: stopped, recording or paused.
- **RTMP Push Stream state**

## Variables

- `recordStatus`: Stopped, Recording or Paused.
- `timeRemain`: the recording time that remains on the internal storage, as hh:mm.

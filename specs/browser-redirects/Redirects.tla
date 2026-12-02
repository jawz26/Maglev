---- MODULE Redirects ----
CONSTANTS Sites, BlockServer
VARIABLES blocked, exceptions, last

vars == <<blocked, exceptions, last>>

Events == {"tap", "script", "server"}
AnySite == CHOOSE site \in Sites: TRUE
NoEvent == [from |-> AnySite, to |-> AnySite, event |-> "none", stop |-> FALSE]
Init == /\ blocked = {}
        /\ exceptions = {}
        /\ last = NoEvent

Toggle(site) ==
    /\ blocked' = IF site \in blocked THEN blocked \ {site} ELSE blocked \cup {site}
    /\ exceptions' = {pair \in exceptions : pair[1] # site}
    /\ last' = NoEvent

Save(from, to) ==
    /\ from \in blocked
    /\ from # to
    /\ exceptions' = exceptions \cup {<<from, to>>}
    /\ UNCHANGED blocked
    /\ last' = NoEvent

Remove(from, to) ==
    /\ exceptions' = exceptions \ {<<from, to>>}
    /\ UNCHANGED blocked
    /\ last' = NoEvent

Navigate(from, to, event) ==
    LET stop == from \in blocked /\ from # to /\ <<from, to>> \notin exceptions
                /\ (event = "script" \/ (BlockServer /\ event = "server"))
    IN /\ last' = [from |-> from, to |-> to, event |-> event, stop |-> stop]
       /\ UNCHANGED <<blocked, exceptions>>

OpenOnce ==
    /\ last.stop
    /\ last' = [last EXCEPT !.event = "openOnce", !.stop = FALSE]
    /\ UNCHANGED <<blocked, exceptions>>

Next == \/ \E site \in Sites: Toggle(site)
        \/ \E from, to \in Sites: Save(from, to) \/ Remove(from, to)
        \/ \E from, to \in Sites, event \in Events: Navigate(from, to, event)
        \/ OpenOnce

Spec == Init /\ [][Next]_vars

AutomaticRedirectsBlocked ==
    (last.event \in {"script", "server"} /\ last.from \in blocked /\ last.from # last.to
        /\ <<last.from, last.to>> \notin exceptions) => last.stop

AllowedNavigationPasses ==
    (last.event \in {"tap", "openOnce"} \/ last.from \notin blocked \/ last.from = last.to
        \/ <<last.from, last.to>> \in exceptions) => ~last.stop

ExceptionsBelongToBlockedSites ==
    \A pair \in exceptions : pair[1] \in blocked /\ pair[1] # pair[2]

====

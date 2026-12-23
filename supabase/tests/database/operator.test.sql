begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select no_plan();
insert into auth.users(id,email) values
 ('a9300000-0000-4000-8000-000000000001','admin@example.invalid'),
 ('a9300000-0000-4000-8000-000000000002','user@example.invalid');
insert into operator_admins(user_id) values('a9300000-0000-4000-8000-000000000001');
select ok(is_operator_admin('a9300000-0000-4000-8000-000000000001'),'Admin recognised');
select ok(not is_operator_admin('a9300000-0000-4000-8000-000000000002'),'Other account is no admin');
select ok(not is_operator_admin(null),'No account is no admin');
select throws_ok($$select save_operator_settings('a9300000-0000-4000-8000-000000000002','{"version":1}',0)$$,'42501',null,'Non-admin cannot save');
select is((save_operator_settings('a9300000-0000-4000-8000-000000000001','{"version":1,"brand":{"appName":"Harmonia"}}',0)->>'revision'),'1','First save');
select throws_ok($$select save_operator_settings('a9300000-0000-4000-8000-000000000001','{"version":1}',0)$$,'40001',null,'Stale revision conflicts');
select throws_ok($$select save_operator_settings('a9300000-0000-4000-8000-000000000001','{"version":2}',1)$$,'22023',null,'Wrong version rejected');
select is((save_operator_settings('a9300000-0000-4000-8000-000000000001','{"version":1,"brand":{"appName":"Neu"}}',1)->>'revision'),'2','Second save');
select is((select config->'brand'->>'appName' from operator_settings where id=1),'Neu','Current state stored');
select is((select count(*)::int from operator_settings_history),2,'History keeps every revision');
set local role authenticated;
select throws_ok($$select * from operator_settings$$,'42501',null,'Clients cannot read the table directly');
select throws_ok($$select save_operator_settings('a9300000-0000-4000-8000-000000000001','{"version":1}',2)$$,'42501',null,'Clients cannot call the save function');
reset role;
delete from auth.users where id='a9300000-0000-4000-8000-000000000001';
select is((select count(*)::int from operator_admins),0,'Admin row removed with the account');
select is((select updated_by from operator_settings where id=1),null,'Settings kept, author cleared');
select * from finish();
rollback;

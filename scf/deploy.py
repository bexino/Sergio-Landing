import base64
import os
import sys
import time
from pathlib import Path

from tencentcloud.common import credential
from tencentcloud.scf.v20180416 import models, scf_client


def main():
    secret_id = os.environ.get("TENCENT_SECRET_ID")
    secret_key = os.environ.get("TENCENT_SECRET_KEY")
    if not secret_id or not secret_key:
        raise RuntimeError("Missing Tencent Cloud credentials in GitHub Actions secrets")
    function_name = os.environ.get("SCF_FUNCTION_NAME", "").strip()
    namespace = os.environ.get("SCF_NAMESPACE", "").strip()
    region = os.environ.get("SCF_REGION", "").strip()
    if not all((function_name, namespace, region)):
        raise RuntimeError("Missing SCF_FUNCTION_NAME, SCF_NAMESPACE or SCF_REGION")
    if len(sys.argv) != 2:
        raise RuntimeError("Usage: python scf/deploy.py scf.zip")
    package = Path(sys.argv[1]).read_bytes()
    if len(package) > 20 * 1024 * 1024:
        raise RuntimeError("Code package exceeds the 20 MB UpdateFunctionCode limit")

    client = scf_client.ScfClient(credential.Credential(secret_id, secret_key), region)
    query = models.GetFunctionRequest()
    query.FunctionName = function_name
    query.Namespace = namespace
    before = client.GetFunction(query)
    if before.Status != "Active":
        raise RuntimeError(f"Function is not Active: {before.Status} {before.StatusDesc}")
    print(f"Updating {region}/{namespace}/{function_name}", flush=True)

    request = models.UpdateFunctionCodeRequest()
    request.FunctionName = function_name
    request.Namespace = namespace
    request.ZipFile = base64.b64encode(package).decode("ascii")
    request.Publish = "FALSE"
    response = client.UpdateFunctionCode(request)
    print(f"Update submitted, RequestId: {response.RequestId}", flush=True)

    # Give the platform time to start the update, then wait for Active.
    time.sleep(10)
    deadline = time.monotonic() + 300
    while time.monotonic() < deadline:
        result = client.GetFunction(query)
        print(f"Function status: {result.Status} {result.StatusDesc or ''}", flush=True)
        if result.Status == "Active":
            if (result.CodeResult or "").lower() == "failed":
                raise RuntimeError(f"Code update failed: {result.CodeError}")
            print("SCF function code updated", flush=True)
            return
        if result.Status in ("CreateFailed", "UpdateFailed", "DeleteFailed"):
            raise RuntimeError(f"Function update failed: {result.StatusDesc}")
        time.sleep(5)
    raise TimeoutError("Timed out waiting for SCF function update")


if __name__ == "__main__":
    main()

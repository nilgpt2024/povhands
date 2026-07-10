package expo.modules.povcamera

import com.facebook.react.bridge.ReadableArray
import com.facebook.react.common.MapBuilder
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp

class POVCameraViewManager : SimpleViewManager<POVCameraView>() {

    companion object {
        const val REACT_CLASS = "POVCameraView"
        const val COMMAND_START_RECORDING = 1
        const val COMMAND_STOP_RECORDING = 2
        const val COMMAND_SWITCH_CAMERA = 3
    }

    override fun getName(): String = REACT_CLASS

    override fun createViewInstance(reactContext: ThemedReactContext): POVCameraView {
        return POVCameraView(reactContext)
    }

    override fun onDropViewInstance(view: POVCameraView) {
        super.onDropViewInstance(view)
        view.releaseResources()
    }

    @ReactProp(name = "facing")
    fun setFacing(view: POVCameraView, facing: String) {
        view.setFacing(facing)
    }

    @ReactProp(name = "enableHandDetection", defaultBoolean = true)
    fun setEnableHandDetection(view: POVCameraView, enabled: Boolean) {
        view.setHandDetectionEnabled(enabled)
    }

    override fun getCommandsMap(): Map<String, Int> {
        return MapBuilder.of(
            "startRecording", COMMAND_START_RECORDING,
            "stopRecording", COMMAND_STOP_RECORDING,
            "switchCamera", COMMAND_SWITCH_CAMERA
        )
    }

    override fun receiveCommand(view: POVCameraView, commandId: Int, args: ReadableArray?) {
        when (commandId) {
            COMMAND_START_RECORDING -> view.startRecording()
            COMMAND_STOP_RECORDING -> view.stopRecording()
            COMMAND_SWITCH_CAMERA -> view.switchCamera()
        }
    }
}
